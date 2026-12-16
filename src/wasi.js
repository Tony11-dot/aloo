/* aloo — minimal WASI (preview1) host with an in-memory filesystem.
 * Runs both the C compiler (cc.wasm) and the programs it produces.
 * Works in browsers (Web Worker / main thread) and in Node for testing. */
(function (root) {
  'use strict';

  var E = { OK: 0, BADF: 8, EXIST: 20, INVAL: 28, ISDIR: 31, NOENT: 44, NOSYS: 52, NOTDIR: 54, SPIPE: 70 };
  var enc = new TextEncoder();
  var dec = new TextDecoder();

  function ExitSignal(code) { this.code = code; }
  function OutputLimit() {}

  function normPath(p) {
    var parts = [];
    p.split('/').forEach(function (s) {
      if (!s || s === '.') return;
      if (s === '..') parts.pop(); else parts.push(s);
    });
    return '/' + parts.join('/');
  }

  function concat(chunks, total) {
    var out = new Uint8Array(total), o = 0;
    for (var i = 0; i < chunks.length; i++) { out.set(chunks[i], o); o += chunks[i].length; }
    return out;
  }

  /**
   * run(module, opts) -> { kind: 'ok'|'trap'|'ole', exitCode, trap, stdout, stderr }
   * opts.args   : string[] (argv)
   * opts.stdin  : string | Uint8Array
   * opts.fs     : Map<string, Uint8Array> (absolute paths), mutated in place
   * opts.outLimit: max bytes of stdout before aborting (default 256 KiB)
   * opts.imports: extra wasm imports by module name ({aloo: {...}}: the debugger's hooks, src/cdbg.js)
   * opts.onReady(ctx): called once the program is instantiated; ctx.memory(), ctx.outLen() (stdout bytes so far),
   *   ctx.inPos() (stdin bytes read so far)
   * result.memBytes: size of the program's memory at exit (the grader uses it to tell "out of memory" from a bad pointer)
   */
  function run(module, opts) {
    var mem = null;
    var args = (opts.args || ['a.out']).map(function (a) { return enc.encode(a + '\0'); });
    var stdin = typeof opts.stdin === 'string' ? enc.encode(opts.stdin) : (opts.stdin || new Uint8Array(0));
    var stdinPos = 0;
    var fs = opts.fs || new Map();
    var limit = opts.outLimit || (256 * 1024);
    var out = [], outLen = 0, err = [], errLen = 0;
    var fds = new Map();
    fds.set(3, { path: '/', dir: true, pre: true });
    var nextFd = 4;

    function V() { return new DataView(mem.buffer); }
    function M() { return new Uint8Array(mem.buffer); }
    function str(ptr, len) { return dec.decode(M().subarray(ptr, ptr + len)); }
    function isDir(path) {
      if (path === '/') return true;
      var pre = path + '/';
      for (var k of fs.keys()) if (k.indexOf(pre) === 0) return true;
      return false;
    }
    function resolve(dirfd, ptr, len) {
      var d = fds.get(dirfd);
      if (!d || !d.dir) return null;
      return normPath(d.path + '/' + str(ptr, len));
    }
    function writeStat(p, type, size) {
      var v = V();
      for (var i = 0; i < 64; i += 8) v.setBigUint64(p + i, 0n, true);
      v.setUint8(p + 16, type);
      v.setBigUint64(p + 24, 1n, true);
      v.setBigUint64(p + 32, BigInt(size), true);
    }
    function iovs(ptr, n, fn) {
      var v = V(), total = 0;
      for (var i = 0; i < n; i++) {
        var p = v.getUint32(ptr + i * 8, true), l = v.getUint32(ptr + i * 8 + 4, true);
        var c = fn(p, l);
        total += c;
        if (c < l) break;
      }
      return total;
    }

    var wasi = {
      args_sizes_get: function (pc, ps) {
        var v = V(), size = 0;
        args.forEach(function (a) { size += a.length; });
        v.setUint32(pc, args.length, true); v.setUint32(ps, size, true); return E.OK;
      },
      args_get: function (pv, pb) {
        var v = V(), m = M();
        args.forEach(function (a) { v.setUint32(pv, pb, true); pv += 4; m.set(a, pb); pb += a.length; });
        return E.OK;
      },
      environ_sizes_get: function (pc, ps) { var v = V(); v.setUint32(pc, 0, true); v.setUint32(ps, 0, true); return E.OK; },
      environ_get: function () { return E.OK; },
      fd_prestat_get: function (fd, p) {
        var d = fds.get(fd);
        if (!d || !d.pre) return E.BADF;
        var v = V(); v.setUint8(p, 0); v.setUint32(p + 4, enc.encode(d.path).length, true); return E.OK;
      },
      fd_prestat_dir_name: function (fd, p, len) {
        var d = fds.get(fd);
        if (!d || !d.pre) return E.BADF;
        M().set(enc.encode(d.path).subarray(0, len), p); return E.OK;
      },
      path_open: function (dirfd, dirflags, pp, pl, oflags, rb, ri, fdflags, pfd) {
        var path = resolve(dirfd, pp, pl);
        if (!path) return E.BADF;
        var exists = fs.has(path);
        var dir = !exists && isDir(path);
        if ((oflags & 2) && !dir) return exists ? E.NOTDIR : E.NOENT;
        if (dir) { fds.set(nextFd, { path: path, dir: true }); V().setUint32(pfd, nextFd++, true); return E.OK; }
        if (!exists) {
          if (!(oflags & 1)) return E.NOENT;
          fs.set(path, new Uint8Array(0));
        } else if ((oflags & 1) && (oflags & 4)) return E.EXIST;
        if (oflags & 8) fs.set(path, new Uint8Array(0));
        fds.set(nextFd, { path: path, pos: 0, append: !!(fdflags & 1) });
        V().setUint32(pfd, nextFd++, true);
        return E.OK;
      },
      fd_close: function (fd) { if (!fds.has(fd)) return E.BADF; fds.delete(fd); return E.OK; },
      fd_read: function (fd, ip, n, pnread) {
        var m = M(), total;
        if (fd === 0) {
          total = iovs(ip, n, function (p, l) {
            var c = Math.min(l, stdin.length - stdinPos);
            m.set(stdin.subarray(stdinPos, stdinPos + c), p); stdinPos += c; return c;
          });
        } else {
          var d = fds.get(fd);
          if (!d) return E.BADF;
          if (d.dir) return E.ISDIR;
          var data = fs.get(d.path) || new Uint8Array(0);
          total = iovs(ip, n, function (p, l) {
            var c = Math.max(0, Math.min(l, data.length - d.pos));
            m.set(data.subarray(d.pos, d.pos + c), p); d.pos += c; return c;
          });
        }
        V().setUint32(pnread, total, true);
        return E.OK;
      },
      fd_write: function (fd, ip, n, pnw) {
        var m = M(), total;
        if (fd === 1 || fd === 2) {
          total = iovs(ip, n, function (p, l) {
            var chunk = m.slice(p, p + l);
            if (fd === 1) { outLen += l; out.push(chunk); if (outLen > limit) throw new OutputLimit(); }
            else if (errLen < limit) { errLen += l; err.push(chunk); }
            return l;
          });
        } else {
          var d = fds.get(fd);
          if (!d) return E.BADF;
          if (d.dir) return E.ISDIR;
          total = iovs(ip, n, function (p, l) {
            var data = fs.get(d.path) || new Uint8Array(0);
            if (d.append) d.pos = data.length;
            var end = d.pos + l;
            if (end > data.length) {
              var grown = new Uint8Array(end);
              grown.set(data);
              data = grown;
              fs.set(d.path, data);
            }
            data.set(m.subarray(p, p + l), d.pos);
            d.pos = end;
            return l;
          });
        }
        V().setUint32(pnw, total, true);
        return E.OK;
      },
      fd_seek: function (fd, off, whence, pnew) {
        var d = fds.get(fd);
        if (!d) return fd <= 2 ? E.SPIPE : E.BADF;
        if (d.dir) return E.ISDIR;
        var size = (fs.get(d.path) || []).length;
        var base = whence === 0 ? 0 : whence === 1 ? d.pos : size;
        var np = base + Number(off);
        if (np < 0) return E.INVAL;
        d.pos = np;
        V().setBigUint64(pnew, BigInt(np), true);
        return E.OK;
      },
      fd_tell: function (fd, p) {
        var d = fds.get(fd);
        if (!d) return E.BADF;
        V().setBigUint64(p, BigInt(d.pos || 0), true); return E.OK;
      },
      fd_fdstat_get: function (fd, p) {
        var v = V(), d = fds.get(fd);
        if (fd > 2 && !d) return E.BADF;
        v.setUint8(p, fd <= 2 ? 2 : d.dir ? 3 : 4);
        v.setUint16(p + 2, 0, true);
        v.setBigUint64(p + 8, 0xffffffffffffffffn, true);
        v.setBigUint64(p + 16, 0xffffffffffffffffn, true);
        return E.OK;
      },
      fd_fdstat_set_flags: function () { return E.OK; },
      fd_filestat_get: function (fd, p) {
        if (fd <= 2) { writeStat(p, 2, 0); return E.OK; }
        var d = fds.get(fd);
        if (!d) return E.BADF;
        writeStat(p, d.dir ? 3 : 4, d.dir ? 0 : (fs.get(d.path) || []).length);
        return E.OK;
      },
      path_filestat_get: function (dirfd, flags, pp, pl, p) {
        var path = resolve(dirfd, pp, pl);
        if (!path) return E.BADF;
        if (fs.has(path)) { writeStat(p, 4, fs.get(path).length); return E.OK; }
        if (isDir(path)) { writeStat(p, 3, 0); return E.OK; }
        return E.NOENT;
      },
      path_unlink_file: function (dirfd, pp, pl) {
        var path = resolve(dirfd, pp, pl);
        if (!path) return E.BADF;
        if (!fs.has(path)) return E.NOENT;
        fs.delete(path); return E.OK;
      },
      path_create_directory: function () { return E.OK; },
      random_get: function (p, len) {
        var m = M();
        for (var i = 0; i < len; i++) m[p + i] = (Math.random() * 256) | 0;
        return E.OK;
      },
      clock_time_get: function (id, prec, p) {
        var now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
        V().setBigUint64(p, BigInt(Math.round(now * 1e6)), true); return E.OK;
      },
      clock_res_get: function (id, p) { V().setBigUint64(p, 1000n, true); return E.OK; },
      sched_yield: function () { return E.OK; },
      proc_exit: function (code) { throw new ExitSignal(code); }
    };

    var imports = {}, extra = opts.imports || {};
    WebAssembly.Module.imports(module).forEach(function (i) {
      if (i.kind !== 'function') return;
      imports[i.module] = imports[i.module] || {};
      var f = i.module === 'wasi_snapshot_preview1' ? wasi[i.name] : extra[i.module] ? extra[i.module][i.name] : null;
      imports[i.module][i.name] = f || function () { return E.NOSYS; };
    });

    var inst = new WebAssembly.Instance(module, imports);
    mem = inst.exports.memory;
    if (opts.onReady) opts.onReady({ memory: function () { return mem; }, outLen: function () { return outLen; }, inPos: function () { return stdinPos; } });
    var res = { kind: 'ok', exitCode: 0, trap: null };
    try {
      inst.exports._start();
    } catch (e) {
      if (e instanceof ExitSignal) res.exitCode = e.code;
      else if (e instanceof OutputLimit) res.kind = 'ole';
      else { res.kind = 'trap'; res.trap = (e && e.message) ? e.message : String(e); }
    }
    res.memBytes = mem.buffer.byteLength;
    res.stdout = concat(out, outLen);
    res.stderr = concat(err, errLen);
    return res;
  }

  var api = { run: run, normPath: normPath, decode: function (u8) { return dec.decode(u8); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlooWasi = api;
})(typeof self !== 'undefined' ? self : globalThis);
