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
  // Programs get at most MAX_PAGES x 64 KiB of memory (a runaway malloc loop would otherwise take 4 GiB of the
  // student's RAM). The compiler emits a memory without a maximum, so write one into the module: malloc then
  // returns NULL at the cap, like on a real machine with a limit.
  var MAX_PAGES = 4096;
  function leb(n) { var o = []; do { var b = n & 127; n >>>= 7; o.push(n ? b | 128 : b); } while (n); return o; }
  function capMemory(bytes) {
    var b = new Uint8Array(bytes), i = 8;
    while (i < b.length) {
      var start = i, id = b[i++], len = 0, shift = 0, x;
      do { x = b[i++]; len |= (x & 127) << shift; shift += 7; } while (x & 128);
      if (id === 5 && b[i] === 1 && b[i + 1] === 0) {            // one memory, flags 0: no maximum yet
        var j = i + 2, min = 0; shift = 0;
        do { x = b[j++]; min |= (x & 127) << shift; shift += 7; } while (x & 128);
        var body = [1, 1].concat(leb(min), leb(Math.max(min, MAX_PAGES)));
        var head = [5].concat(leb(body.length));
        var out = new Uint8Array(start + head.length + body.length + (b.length - i - len));
        out.set(b.subarray(0, start)); out.set(head, start); out.set(body, start + head.length);
        out.set(b.subarray(i + len), start + head.length + body.length);
        return out;
      }
      i += len;
    }
    return b;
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
      WebAssembly.compile(capMemory(m.wasm)).then(function (mod) {
        for (var k = 0; k < m.inputs.length; k++) {
          self.postMessage({ id: m.id, type: 'start', k: k });
          var t0 = performance.now();
          var r;
          try {
            r = Wasi.run(mod, { args: ['a.out'], stdin: m.inputs[k], outLimit: m.outLimit || 65536 });
          } catch (err) {
            r = { kind: 'trap', exitCode: 0, trap: String((err && err.message) || err), stdout: new Uint8Array(0), stderr: new Uint8Array(0) };
          }
          if (r.kind === 'trap' && r.memBytes > (MAX_PAGES - 256) * 65536) r.trap = 'out of memory (limit ' + MAX_PAGES / 16 + ' MB)';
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
