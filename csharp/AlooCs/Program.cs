// Entry points the aloo worker calls (src/cs-worker.js). Every call returns a small JSON string.
using System;
using System.Diagnostics;
using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Versioning;
using Aloo;

[assembly: SupportedOSPlatform("browser")]

public static partial class Program
{
    static byte[] loaded;

    public static void Main() { }

    [JSExport]
    public static string Init()
    {
        var t = Stopwatch.StartNew();
        Core.Init();
        return Core.Json(("ok", true), ("ms", t.Elapsed.TotalMilliseconds));
    }

    [JSExport]
    public static string Compile(string source, string fileName)
    {
        var t = Stopwatch.StartNew();
        try
        {
            var r = Core.Compile(source, fileName);
            return Core.Json(("ok", r.Ok), ("stderr", r.Messages), ("asm", r.Ok ? Convert.ToBase64String(r.Assembly) : null), ("ms", t.Elapsed.TotalMilliseconds));
        }
        catch (Exception e)
        {
            return Core.Json(("ok", false), ("stderr", "[compiler crashed: " + e.GetType().Name + ": " + e.Message + "]"), ("asm", null), ("ms", t.Elapsed.TotalMilliseconds));
        }
    }

    [JSExport]
    public static string Load(string asmBase64)
    {
        loaded = Convert.FromBase64String(asmBase64);
        return Core.Json(("ok", true));
    }

    [JSExport]
    public static string Run(string input, int outLimit)
    {
        var t = Stopwatch.StartNew();
        var r = Core.Run(loaded, input, outLimit);
        return Core.Json(("kind", r.Kind), ("out", r.Out), ("err", r.Err), ("exit", r.Exit), ("ms", t.Elapsed.TotalMilliseconds));
    }
}
