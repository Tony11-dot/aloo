// Node driver for the in-browser compiler: same public/toolchain.json + src/wasi.js the site uses.
// Library: const W = require('./wcc'); const c = W.compile(src); W.exec(c.module, stdin)
// CLI:     node tools/wcc.js file.c [stdin-file]
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./paths');
const Wasi = require(path.join(P.SRC, 'wasi.js'));

let toolchain = null, ccModule = null;
const STACK = '--stack-size=8388608';
// the worker must link with the same stack, or the build checks a different program than the site runs
if (!fs.readFileSync(path.join(P.SRC, 'worker.js'), 'utf8').includes("'" + STACK + "'")) throw new Error('src/worker.js links with a different --stack-size than tools/wcc.js');
function load() {
  if (toolchain) return;
  const file = path.join(P.PUBLIC, 'toolchain.json');
  if (!fs.existsSync(file)) throw new Error('public/toolchain.json missing: run `npm run toolchain` first');
  const tc = JSON.parse(fs.readFileSync(file, 'utf8'));
  toolchain = new Map();
  for (const [p, b64] of Object.entries(tc.files)) toolchain.set(p, new Uint8Array(Buffer.from(b64, 'base64')));
  ccModule = new WebAssembly.Module(fs.readFileSync(path.join(P.PUBLIC, 'cc.wasm')));
}

function compile(src, extraArgs = []) {
  load();
  const vfs = new Map(toolchain);
  vfs.set('/tmp/main.c', new TextEncoder().encode(src));
  // the C stack the site's worker gives a program (src/worker.js): gcc's 8 MB on Linux, not xcc's default 8 KB
  const r = Wasi.run(ccModule, { args: ['/usr/bin/cc', STACK, ...extraArgs, '-o', '/tmp/a.wasm', '/tmp/main.c', '/usr/lib/aloo_io.o'], fs: vfs });
  const ok = r.kind === 'ok' && r.exitCode === 0 && vfs.has('/tmp/a.wasm');
  return { ok, stderr: Wasi.decode(r.stderr), exitCode: r.exitCode, kind: r.kind, trap: r.trap,
    module: ok ? new WebAssembly.Module(vfs.get('/tmp/a.wasm')) : null, bytes: ok ? vfs.get('/tmp/a.wasm') : null };
}

// cc -E: the program as the compiler sees it after the preprocessor (the debugger instruments this, src/cdbg.js)
function preprocess(src, file = '/tmp/main.c') {
  load();
  const vfs = new Map(toolchain);
  vfs.set(file, new TextEncoder().encode(src));
  const r = Wasi.run(ccModule, { args: ['/usr/bin/cc', '-E', file], fs: vfs });
  return { ok: r.kind === 'ok' && r.exitCode === 0, text: Wasi.decode(r.stdout), stderr: Wasi.decode(r.stderr) };
}

function exec(module, stdin) {
  const t = process.hrtime.bigint();
  const r = Wasi.run(module, { args: ['a.out'], stdin });
  return { ...r, stdout: Wasi.decode(r.stdout), stderr: Wasi.decode(r.stderr), ms: Number(process.hrtime.bigint() - t) / 1e6 };
}

module.exports = { compile, exec, preprocess };

if (require.main === module) {
  const src = fs.readFileSync(process.argv[2], 'utf8');
  const t0 = Date.now();
  const c = compile(src);
  console.error(`[compile ${c.ok ? 'ok' : 'FAILED'} in ${Date.now() - t0}ms]`);
  if (c.stderr) console.error(c.stderr);
  if (!c.ok) process.exit(1);
  const r = exec(c.module, process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8') : '');
  process.stdout.write(r.stdout);
  console.error(`\n[run ${r.kind} exit=${r.exitCode} ${r.trap || ''} ${r.ms.toFixed(1)}ms]`);
}
