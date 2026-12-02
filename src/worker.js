/* aloo grader worker. Concatenated after wasi.js and started from a blob: URL.
 * Messages in:  {cmd:'compile', id, tc, src, name}
 *               {cmd:'run', id, wasm(ArrayBuffer), inputs:[string], outLimit}
 * Messages out: {id, type:'compiled', ok, stderr, ms, wasm}
 *               {id, type:'start', k} / {id, type:'result', k, kind, exit, trap, out, err, ms} / {id, type:'done'}
 *               {id, type:'error', error} */
(function () {
  'use strict';
  var Wasi = self.AlooWasi;
  var enc = new TextEncoder(), dec = new TextDecoder();
  var toolchain = null, ccModule = null, loading = null;

  function b64(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function loadToolchain(url) {
    if (ccModule) return Promise.resolve();
    if (!loading) {
      loading = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('Could not download the compiler (HTTP ' + r.status + ')');
        return r.json();
      }).then(function (j) {
        toolchain = new Map();
        Object.keys(j.files).forEach(function (p) { toolchain.set(p, b64(j.files[p])); });
        return WebAssembly.compile(toolchain.get('/usr/bin/cc'));
      }).then(function (m) { ccModule = m; });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }

  self.onmessage = function (e) {
    var m = e.data;
    if (m.cmd === 'compile') {
      loadToolchain(m.tc).then(function () {
        var vfs = new Map(toolchain);
        var path = '/home/student/' + (m.name || 'main.c');
        vfs.set(path, enc.encode(m.src));
        var t0 = performance.now();
        var r = Wasi.run(ccModule, { args: ['/usr/bin/cc', '-o', '/tmp/a.wasm', path, '/usr/lib/aloo_io.o'], fs: vfs });
        var wasm = vfs.get('/tmp/a.wasm');
        var ok = r.kind === 'ok' && r.exitCode === 0 && !!wasm;
        var stderr = dec.decode(r.stderr);
        if (r.kind === 'trap') stderr += '\n[compiler crashed: ' + r.trap + ']';
        var buf = ok ? wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) : null;
        self.postMessage({ id: m.id, type: 'compiled', ok: ok, stderr: stderr, ms: performance.now() - t0, wasm: buf }, buf ? [buf] : []);
      }).catch(function (err) {
        self.postMessage({ id: m.id, type: 'error', error: String((err && err.message) || err) });
      });
    } else if (m.cmd === 'run') {
      WebAssembly.compile(m.wasm).then(function (mod) {
        for (var k = 0; k < m.inputs.length; k++) {
          self.postMessage({ id: m.id, type: 'start', k: k });
          var t0 = performance.now();
          var r;
          try {
            r = Wasi.run(mod, { args: ['a.out'], stdin: m.inputs[k], outLimit: m.outLimit || 65536 });
          } catch (err) {
            r = { kind: 'trap', exitCode: 0, trap: String((err && err.message) || err), stdout: new Uint8Array(0), stderr: new Uint8Array(0) };
          }
          self.postMessage({
            id: m.id, type: 'result', k: k, kind: r.kind, exit: r.exitCode, trap: r.trap,
            out: dec.decode(r.stdout), err: dec.decode(r.stderr).slice(0, 4000), ms: performance.now() - t0
          });
        }
        self.postMessage({ id: m.id, type: 'done' });
      }).catch(function (err) {
        self.postMessage({ id: m.id, type: 'error', error: String((err && err.message) || err) });
      });
    }
  };
})();
