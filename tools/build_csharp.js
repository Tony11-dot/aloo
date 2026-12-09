#!/usr/bin/env node
// The C# toolchain for the Bagrut track (docs/TRACKS.md, "Bagrut").
//   1. csharp/AlooCs (Roslyn + .NET, WebAssembly) -> public/csharp/fw-<build>/   the browser's compiler, loaded by a
//      module worker (src/cs-worker.js, copied by tools/build_site.js as public/csharp/worker-<build>.js)
//   2. csharp/Native -> csharp/Native/bin/Release/net8.0/Native.dll   the native checker tools/build_exams.js runs
// <build> is a hash of the files, so a new compiler never mixes with an old one in a browser cache.
// Needs the .NET 8 SDK (no workloads). Usage: node tools/build_csharp.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const P = require('./paths');

const CS = path.join(P.ROOT, 'csharp');
const pub = path.join(P.BUILD, 'csharp-pub');
function run(args, cwd) {
  const r = spawnSync('dotnet', args, { cwd, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) { console.error(r.stdout.slice(-4000) + r.stderr.slice(-4000)); process.exit(1); }
  return r.stdout;
}

// A stale obj/ can mix an old trim result into a new publish: always start clean.
for (const d of ['AlooCs/obj', 'AlooCs/bin']) fs.rmSync(path.join(CS, d), { recursive: true, force: true });
fs.rmSync(pub, { recursive: true, force: true });
run(['publish', '-c', 'Release', '-o', pub, '-nologo'], path.join(CS, 'AlooCs'));
run(['build', '-c', 'Release', '-nologo'], path.join(CS, 'Native'));

const fw = path.join(pub, 'wwwroot', '_framework');
const files = fs.readdirSync(fw).filter((f) => !/\.(br|gz)$/.test(f)).sort();
const h = crypto.createHash('sha256');
for (const f of files) h.update(f).update(fs.readFileSync(path.join(fw, f)));
const build = h.digest('hex').slice(0, 10);

const out = path.join(P.PUBLIC, 'csharp');
fs.mkdirSync(out, { recursive: true });
for (const d of fs.readdirSync(out)) if (/^fw-/.test(d) && d !== 'fw-' + build) fs.rmSync(path.join(out, d), { recursive: true, force: true });
const dest = path.join(out, 'fw-' + build);
fs.mkdirSync(dest, { recursive: true });
let bytes = 0;
for (const f of files) { fs.copyFileSync(path.join(fw, f), path.join(dest, f)); bytes += fs.statSync(path.join(dest, f)).size; }
fs.writeFileSync(path.join(out, 'build.json'), JSON.stringify({ build, files: files.length, bytes }) + '\n');
console.log(`public/csharp/fw-${build}: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB (gzip on the wire is about a third) | native checker: csharp/Native/bin/Release/net8.0/Native.dll`);
