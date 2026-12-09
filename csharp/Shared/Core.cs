// The C# compiler and runner aloo uses, shared by the browser build (AlooCs, WebAssembly) and the native checker
// (Native, used by tools/build_exams.js). Roslyn compiles the student's file together with Unit4.cs (the course's
// Node/Queue/Stack/BinNode); each test loads a fresh copy of the program, gives Main the test's input on Console.In and
// keeps what it writes to Console.Out.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Runtime.Versioning;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

namespace Aloo
{
    public static class Core
    {
        static List<MetadataReference> refs;
        static SyntaxTree unit4;
        static readonly CSharpParseOptions Parse = new CSharpParseOptions(LanguageVersion.CSharp12);

        static Stream Resource(string name)
        {
            var asm = typeof(Core).Assembly;
            var full = asm.GetManifestResourceNames().FirstOrDefault(n => n.EndsWith(name, StringComparison.Ordinal));
            if (full == null) throw new InvalidOperationException("missing resource " + name);
            return asm.GetManifestResourceStream(full);
        }

        // The reference assemblies (System.Runtime, System.Console, ...) and Unit4.cs travel inside this assembly.
        public static void Init()
        {
            if (refs != null) return;
            var list = new List<MetadataReference>();
            foreach (var name in new[] { "System.Runtime.dll", "System.Console.dll", "System.Collections.dll", "System.Linq.dll" })
            {
                using var s = Resource("ref." + name);
                var ms = new MemoryStream();
                s.CopyTo(ms);
                list.Add(MetadataReference.CreateFromImage(ms.ToArray(), filePath: name));
            }
            using (var r = new StreamReader(Resource("Unit4.cs")))
                unit4 = CSharpSyntaxTree.ParseText(r.ReadToEnd(), Parse, path: "Unit4.cs");
            refs = list;
        }

        public sealed class CompileResult
        {
            public bool Ok;
            public string Messages = "";
            public byte[] Assembly;
        }

        // Messages look like csc's: "Program.cs(12,9): error CS1002: ; expected". Only the student's file is shown.
        public static CompileResult Compile(string source, string fileName)
        {
            Init();
            var tree = CSharpSyntaxTree.ParseText(source, Parse, path: fileName);
            var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, optimizationLevel: OptimizationLevel.Release,
                concurrentBuild: false, deterministic: true, nullableContextOptions: NullableContextOptions.Disable);
            var comp = CSharpCompilation.Create("Program", new[] { tree, unit4 }, refs, options);
            var ms = new MemoryStream();
            var res = comp.Emit(ms);
            var sb = new StringBuilder();
            var shown = res.Diagnostics
                .Where(d => d.Severity == DiagnosticSeverity.Error || (d.Severity == DiagnosticSeverity.Warning && d.WarningLevel <= 1))
                .OrderBy(d => d.Severity == DiagnosticSeverity.Error ? 0 : 1).ThenBy(d => d.Location.SourceSpan.Start);
            int n = 0;
            foreach (var d in shown)
            {
                if (++n > 40) { sb.Append("... more messages not shown\n"); break; }
                var span = d.Location.GetLineSpan();
                string where = d.Location.IsInSource ? span.Path + "(" + (span.StartLinePosition.Line + 1) + "," + (span.StartLinePosition.Character + 1) + "): " : "";
                sb.Append(where).Append(d.Severity == DiagnosticSeverity.Error ? "error " : "warning ").Append(d.Id).Append(": ")
                  .Append(d.GetMessage(CultureInfo.InvariantCulture)).Append('\n');
            }
            return new CompileResult { Ok = res.Success, Messages = sb.ToString(), Assembly = res.Success ? ms.ToArray() : null };
        }

        public sealed class RunResult
        {
            public string Kind = "ok";      // ok | exception | nomain | outlimit
            public string Out = "";
            public string Err = "";
            public int Exit;
        }

        // Output past the limit stops the program (a runaway print loop).
        sealed class LimitedWriter : StringWriter
        {
            readonly int limit;
            public LimitedWriter(int limit) : base(CultureInfo.InvariantCulture) { this.limit = limit; }
            public override Encoding Encoding => Encoding.UTF8;
            void Check() { if (GetStringBuilder().Length > limit) throw new OutputLimitException(); }
            public override void Write(char value) { base.Write(value); Check(); }
            public override void Write(string value) { base.Write(value); Check(); }
            public override void Write(char[] buffer, int index, int count) { base.Write(buffer, index, count); Check(); }
        }
        public sealed class OutputLimitException : Exception { public OutputLimitException() : base("output limit") { } }

        public static RunResult Run(byte[] image, string input, int outLimit)
        {
            var r = new RunResult();
            Assembly asm;
            try { asm = System.Reflection.Assembly.Load(image); }     // a fresh copy: static fields start over in every test
            catch (Exception e) { r.Kind = "exception"; r.Err = "could not load the program: " + e.Message; return r; }
            var main = asm.EntryPoint;
            if (main == null) { r.Kind = "nomain"; r.Err = "The program has no Main method."; return r; }
            var outw = new LimitedWriter(outLimit);
            var errw = new LimitedWriter(4000);
            TextWriter oldOut = Console.Out, oldErr = Console.Error;   // (Console.In cannot be read in the browser build)
            var culture = CultureInfo.CurrentCulture;
            try
            {
                CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
                Console.SetIn(new StringReader(input ?? ""));
                Console.SetOut(outw);
                Console.SetError(errw);
                object ret = main.Invoke(null, main.GetParameters().Length == 0 ? null : new object[] { new string[0] });
                if (ret is int code) r.Exit = code;
            }
            catch (TargetInvocationException e) when (e.InnerException != null)
            {
                var x = e.InnerException;
                if (x is OutputLimitException) r.Kind = "outlimit";
                else { r.Kind = "exception"; r.Err = Describe(x); }
            }
            catch (Exception x)
            {
                r.Kind = "exception"; r.Err = Describe(x);
            }
            finally
            {
                Console.SetIn(TextReader.Null); Console.SetOut(oldOut); Console.SetError(oldErr);
                CultureInfo.CurrentCulture = culture;
            }
            r.Out = outw.ToString();
            if (errw.ToString().Length > 0) r.Err = errw.ToString() + (r.Err.Length > 0 ? "\n" + r.Err : "");
            return r;
        }

        // "NullReferenceException: Object reference not set to an instance of an object." plus the student's frames.
        static string Describe(Exception x)
        {
            var sb = new StringBuilder(x.GetType().Name + ": " + x.Message);
            var st = x.StackTrace;
            if (!string.IsNullOrEmpty(st))
            {
                var lines = st.Split('\n').Select(l => l.Trim()).Where(l => l.StartsWith("at ") && !l.Contains("System.Reflection") && !l.Contains("System.RuntimeMethodHandle")).Take(6);
                foreach (var l in lines) sb.Append("\n  ").Append(l);
            }
            return sb.ToString();
        }

        // Tiny JSON writer for the results (no reflection, nothing for the trimmer to break).
        public static string Json(params (string key, object value)[] fields)
        {
            var sb = new StringBuilder("{");
            for (int i = 0; i < fields.Length; i++)
            {
                if (i > 0) sb.Append(',');
                Str(sb, fields[i].key); sb.Append(':');
                var v = fields[i].value;
                if (v == null) sb.Append("null");
                else if (v is bool b) sb.Append(b ? "true" : "false");
                else if (v is int || v is long || v is double) sb.Append(Convert.ToString(v, CultureInfo.InvariantCulture));
                else if (v is RawJson raw) sb.Append(raw.Text);
                else Str(sb, v.ToString());
            }
            return sb.Append('}').ToString();
        }
        public sealed class RawJson { public string Text; public RawJson(string t) { Text = t; } }
        public static void Str(StringBuilder sb, string s)
        {
            sb.Append('"');
            foreach (char c in s)
            {
                switch (c)
                {
                    case '"': sb.Append("\\\""); break;
                    case '\\': sb.Append("\\\\"); break;
                    case '\n': sb.Append("\\n"); break;
                    case '\r': sb.Append("\\r"); break;
                    case '\t': sb.Append("\\t"); break;
                    default:
                        if (c < 0x20 || c == 0x2028 || c == 0x2029) sb.Append("\\u").Append(((int)c).ToString("x4"));
                        else sb.Append(c);
                        break;
                }
            }
            sb.Append('"');
        }
    }
}
