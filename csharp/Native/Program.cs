// Native checker: reads {"source", "file", "inputs": [...]} as JSON on stdin and prints
// {"ok", "stderr", "results": [{"kind", "out", "err", "ms"}]} on stdout. Used by tools/build_exams.js for the reference
// outputs (the reference solution runs on .NET itself, not in the browser build).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Threading;
using Aloo;

public static class Program
{
    public static int Main()
    {
        var doc = JsonDocument.Parse(Console.In.ReadToEnd()).RootElement;
        string source = doc.GetProperty("source").GetString();
        string file = doc.TryGetProperty("file", out var f) ? f.GetString() : "Program.cs";
        var c = Core.Compile(source, file);
        var sb = new StringBuilder();
        sb.Append("{\"ok\":").Append(c.Ok ? "true" : "false").Append(",\"stderr\":");
        Core.Str(sb, c.Messages);
        sb.Append(",\"results\":[");
        if (c.Ok && doc.TryGetProperty("inputs", out var inputs))
        {
            int k = 0;
            foreach (var inp in inputs.EnumerateArray())
            {
                if (k++ > 0) sb.Append(',');
                Core.RunResult r = null;
                var t = Stopwatch.StartNew();
                // a big stack, like the browser's interpreter: deep recursion on long chains must not crash the reference
                var th = new Thread(() => { r = Core.Run(c.Assembly, inp.GetString(), 1 << 20); }, 256 << 20);
                th.Start();
                if (!th.Join(20000)) { Console.Out.Write("{\"fatal\":\"timeout on test " + (k - 1) + "\"}"); Environment.Exit(3); }
                sb.Append(Core.Json(("kind", r.Kind), ("out", r.Out), ("err", r.Err), ("ms", t.Elapsed.TotalMilliseconds)));
            }
        }
        sb.Append("]}");
        var stdout = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false));
        stdout.Write(sb.ToString());
        stdout.Flush();
        return 0;
    }
}
