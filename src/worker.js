/* aloo grader worker. Concatenated after wasi.js and cdbg.js and started from a blob: URL.
 * Messages in:  {cmd:'compile', id, tc (toolchain.json URL), cc (cc.wasm URL), src, name}
 *               {cmd:'run', id, wasm(ArrayBuffer), inputs:[string], outLimit}
 *               {cmd:'debug', id, tc, cc, src, name, stdin, maxSteps}
 * Messages out: {id, type:'compiled', ok, stderr, ms, wasm}
 *               {id, type:'start', k} / {id, type:'result', k, kind, exit, trap, out, err, ms} / {id, type:'done'}
 *               {id, type:'debugged', ok, stage ('compile'|'instrument'|'internal' when not ok), stderr|error, line, dbg, trace, wasm}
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

  // The compiled compiler is kept in IndexedDB (key = build hash), so a repeat visit skips downloading and compiling
  // 340 KB of wasm. Everything here is best effort: any failure just means "not cached".
  function openCache() {
    return new Promise(function (resolve) {
      try {
        var r = indexedDB.open('aloo-cc', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('m'); };
        r.onsuccess = function () { resolve(r.result); };
        r.onerror = r.onblocked = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
  }
  function cacheGet(key) {
    return openCache().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var g = db.transaction('m').objectStore('m').get(key);
          g.onsuccess = function () { resolve(g.result instanceof WebAssembly.Module ? g.result : null); };
          g.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }
  function cachePut(key, mod) {
    return openCache().then(function (db) {
      if (!db) return;
      try { var os = db.transaction('m', 'readwrite').objectStore('m'); os.clear(); os.put(mod, key); } catch (e) { /* not cacheable here */ }
    });
  }
  function compileCC(resp) {
    var streamed = WebAssembly.compileStreaming ? WebAssembly.compileStreaming(resp.clone()) : Promise.reject(new Error('no streaming'));
    return streamed.catch(function () { return resp.arrayBuffer().then(function (b) { return WebAssembly.compile(b); }); });
  }
  function loadToolchain(url, ccUrl) {
    if (ccModule) return Promise.resolve();
    if (!loading) {
      function offline() { throw new Error('Could not download the compiler. Check your connection (or any blocker) and try again.'); }
      var ccResp = fetch(ccUrl);          // starts now, in parallel with the toolchain files
      ccResp.catch(function () {});
      loading = fetch(url).catch(offline).then(function (r) {
        if (!r.ok) throw new Error('Could not download the compiler (HTTP ' + r.status + ')');
        return r.json();
      }).then(function (j) {
        toolchain = new Map();
        Object.keys(j.files).forEach(function (p) { toolchain.set(p, b64(j.files[p])); });
        return cacheGet(j.build).then(function (hit) {
          if (hit) { ccResp.then(function (r) { if (r.body) r.body.cancel(); }, function () {}); return hit; }
          return ccResp.catch(offline).then(function (r) {
            if (!r.ok) throw new Error('Could not download the compiler (HTTP ' + r.status + ')');
            return compileCC(r);
          }).then(function (m) { cachePut(j.build, m); return m; });
        });
      }).then(function (m) { ccModule = m; });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }

  var CC_FLAGS = ['--stack-size=8388608'];
  function cc(vfs, args) { return Wasi.run(ccModule, { args: ['/usr/bin/cc'].concat(args), fs: vfs }); }
  function ab(u8) { return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength); }

  // The debugger (src/cdbg.js): the program is compiled as it is (its errors are the student's), then its
  // preprocessed text is instrumented, compiled with the same flags and run once, recording every step.
  function debugRun(m) {
    var Dbg = self.AlooDbg, path = '/home/student/' + (m.name || 'main.c');
    var vfs = new Map(toolchain);
    vfs.set(path, enc.encode(m.src));
    var r = cc(vfs, CC_FLAGS.concat(['-o', '/tmp/a.wasm', path, '/usr/lib/aloo_io.o']));
    var plain = vfs.get('/tmp/a.wasm');
    if (r.kind !== 'ok' || r.exitCode !== 0 || !plain) return { ok: false, stage: 'compile', stderr: dec.decode(r.stderr) + (r.kind === 'trap' ? '\n[compiler crashed: ' + r.trap + ']' : '') };
    var pp = cc(vfs, ['-E', path]);
    if (pp.kind !== 'ok' || pp.exitCode !== 0) return { ok: false, stage: 'internal', error: 'preprocessor: ' + dec.decode(pp.stderr) };
    var ins;
    try { ins = Dbg.instrument(dec.decode(pp.stdout), m.src, path); }
    catch (err) { if (err instanceof Dbg.DbgError) return { ok: false, stage: 'instrument', error: err.message, line: err.user ? err.line : 0 }; throw err; }
    var ipath = '/tmp/aloo_debug.c';
    vfs.set(ipath, enc.encode(ins.code)); vfs.delete('/tmp/d.wasm');
    var r2 = cc(vfs, CC_FLAGS.concat(['-o', '/tmp/d.wasm', ipath, '/usr/lib/aloo_io.o']));
    var dw = vfs.get('/tmp/d.wasm');
    if (r2.kind !== 'ok' || r2.exitCode !== 0 || !dw) return { ok: false, stage: 'internal', error: 'the instrumented program did not compile: ' + dec.decode(r2.stderr).slice(0, 2000) };
    var mod = new WebAssembly.Module(capMemory(dw));
    var tr = Dbg.record(mod, ins.dbg, m.stdin || '', { wasmBytes: dw, maxSteps: m.maxSteps || 100000 });
    return { ok: true, dbg: ins.dbg, trace: tr, wasm: ab(plain) };
  }

  self.onmessage = function (e) {
    var m = e.data;
    if (m.cmd === 'debug') {
      loadToolchain(m.tc, m.cc).then(function () {
        var t0 = performance.now(), res;
        try { res = debugRun(m); } catch (err) { res = { ok: false, stage: 'internal', error: String((err && err.stack) || err) }; }
        res.id = m.id; res.type = 'debugged'; res.ms = performance.now() - t0;
        var xfer = [];
        if (res.trace) {
          var tr = res.trace;
          ['sid', 'kind', 'ev', 'out', 'inp', 'depth', 'evs', 'bytes', 'stdout', 'stderr'].forEach(function (k) { if (tr[k] && tr[k].buffer && xfer.indexOf(tr[k].buffer) < 0) xfer.push(tr[k].buffer); });
          if (res.wasm) xfer.push(res.wasm);
        }
        self.postMessage(res, xfer);
      }).catch(function (err) {
        self.postMessage({ id: m.id, type: 'error', error: String((err && err.message) || err) });
      });
    } else if (m.cmd === 'compile') {
      loadToolchain(m.tc, m.cc).then(function () {
        var vfs = new Map(toolchain);
        var path = '/home/student/' + (m.name || 'main.c');
        vfs.set(path, enc.encode(m.src));
        var t0 = performance.now();
        // xcc gives a program an 8 KB C stack; gcc on Linux (Gradescope) gives 8 MB, so a local int board[50][50] would trap
        // here and pass there. tools/wcc.js passes the same flag, so the build checks what the site runs.
        var r = Wasi.run(ccModule, { args: ['/usr/bin/cc', '--stack-size=8388608', '-o', '/tmp/a.wasm', path, '/usr/lib/aloo_io.o'], fs: vfs });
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
