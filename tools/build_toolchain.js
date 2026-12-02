// compiler/wccfiles.zip (xcc's browser bundle: cc.wasm + headers + libc) -> public/toolchain.json,
// then compile compiler/aloo_scanf.c + compiler/aloo_printf.c (one translation unit) with that same sandboxed compiler
// and add it as /usr/lib/aloo_io.o.
// Why: xcc's own vfscanf has no %c (the course skeletons read chars with scanf(" %c")) and its vfprintf lacks
// flags such as ' ' and '#', integer precision, %hd and %5c.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const P = require('./paths');
const Wasi = require(path.join(P.SRC, 'wasi.js'));

const out = path.join(P.PUBLIC, 'toolchain.json');
fs.mkdirSync(P.PUBLIC, { recursive: true });
const py = spawnSync('python3', ['-I', path.join(__dirname, 'pack_toolchain.py'), path.join(P.COMPILER, 'wccfiles.zip'), out], { encoding: 'utf8' });
if (py.status !== 0) { console.error(py.stderr); process.exit(1); }

const tc = JSON.parse(fs.readFileSync(out, 'utf8'));
const vfs = new Map();
for (const [p, b] of Object.entries(tc.files)) vfs.set(p, new Uint8Array(Buffer.from(b, 'base64')));
vfs.set('/tmp/aloo_io.c', Buffer.concat(['aloo_scanf.c', 'aloo_printf.c'].map((f) => fs.readFileSync(path.join(P.COMPILER, f)))));
const cc = new WebAssembly.Module(vfs.get('/usr/bin/cc'));
const r = Wasi.run(cc, { args: ['/usr/bin/cc', '-c', '-o', '/usr/lib/aloo_io.o', '/tmp/aloo_io.c'], fs: vfs });
if (r.kind !== 'ok' || r.exitCode !== 0 || !vfs.has('/usr/lib/aloo_io.o')) { console.error('aloo_scanf.c/aloo_printf.c failed:\n' + Wasi.decode(r.stderr)); process.exit(1); }
tc.files['/usr/lib/aloo_io.o'] = Buffer.from(vfs.get('/usr/lib/aloo_io.o')).toString('base64');
fs.writeFileSync(out, JSON.stringify(tc));
console.log(`public/toolchain.json: ${Object.keys(tc.files).length} files, ${(fs.statSync(out).size / 1024).toFixed(0)} KB (aloo_io.o ${vfs.get('/usr/lib/aloo_io.o').length} B)`);
