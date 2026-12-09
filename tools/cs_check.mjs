// The browser's C# compiler (public/csharp/fw-<build>, the same files the site loads) driven from Node, for
// tools/build_exams.js. stdin: {"programs": [{"name", "source"}], "inputs": [...], "outLimit"}
// stdout: {"programs": [{"ok", "stderr", "results": [{"kind", "out", "err", "ms"}]}], "crashed": index | -1}
// A program that crashes the runtime (stack overflow) ends this process: its test is "crash", the rest of its
// tests are not run, and "crashed" tells the caller to start a new process for the programs after it.
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { build } = JSON.parse(readFileSync(path.join(root, 'public', 'csharp', 'build.json'), 'utf8'));
const { dotnet } = await import(pathToFileURL(path.join(root, 'public', 'csharp', 'fw-' + build, 'dotnet.js')).href);
const job = JSON.parse(readFileSync(0, 'utf8'));
const rt = await dotnet.withModuleConfig({ print() {}, printErr() {} }).create();
const api = (await rt.getAssemblyExports('AlooCs.dll')).Program;
api.Init();

const out = { programs: [], crashed: -1 };
// exit only after stdout is flushed: a pipe takes 8 KB at a time, and process.exit would cut the rest
const done = async () => { await new Promise((r) => process.stdout.write(JSON.stringify(out), r)); process.exit(0); };
for (let p = 0; p < job.programs.length; p++) {
  const prog = job.programs[p];
  const c = JSON.parse(api.Compile(prog.source, prog.name || 'Program.cs'));
  const entry = { ok: c.ok, stderr: c.stderr, results: [] };
  out.programs.push(entry);
  if (!c.ok) continue;
  api.Load(c.asm);
  for (const input of job.inputs) {
    const t = process.hrtime.bigint();
    try {
      const r = JSON.parse(api.Run(input, job.outLimit || 65536));
      entry.results.push({ kind: r.kind, out: r.out, err: r.err, ms: Number(process.hrtime.bigint() - t) / 1e6 });
    } catch (e) {
      entry.results.push({ kind: 'crash', out: '', err: 'runtime stopped (stack overflow?)', ms: 0 });
      out.crashed = p;
      await done();
    }
  }
}
await done();
