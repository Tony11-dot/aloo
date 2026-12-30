/* aloo C# worker: Roslyn (the real C# compiler) and .NET, compiled to WebAssembly, in a module worker.
 * Built by tools/build_csharp.js into public/csharp/<build>/ and copied here as public/csharp/worker-<build>.js by
 * tools/build_site.js (__CS_FRAMEWORK__ is that folder). Speaks the same messages as the C worker (src/worker.js):
 * in:  {cmd:'compile', id, src, name}
 *      {cmd:'run', id, wasm (ArrayBuffer: the compiled assembly), inputs:[string], outLimit}
 * out: {id, type:'compiled', ok, stderr, ms, wasm}
 *      {id, type:'start', k} / {id, type:'result', k, kind, exit, trap, out, err, ms} / {id, type:'done'}
 *      {id, type:'restart', k}: test k broke the runtime (stack overflow); start a fresh worker for the next test
 *      {id, type:'error', error} */
import { dotnet } from './__CS_FRAMEWORK__/dotnet.js';

// Harden the worker. A compiled C# program runs here with the full BCL (HttpClient, sockets).
// This worker only ever loads its own assets (same-origin, under this folder), so we block every
// *cross-origin* network path: a pasted "solution" then can't phone home, reach Firestore, or send
// out anything it managed to read (e.g. a sign-in token). Same-origin stays open for the runtime.
(function hardenWorker() {
  const ORIGIN = self.location.origin;
  const sameOrigin = function (u) { try { return new URL(u, self.location.href).origin === ORIGIN; } catch (e) { return false; } };
  if (self.fetch) {
    const realFetch = self.fetch.bind(self);
    self.fetch = function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url);
      if (!sameOrigin(url)) return Promise.reject(new TypeError('Network access is blocked in the sandbox'));
      return realFetch(input, init);
    };
  }
  try {
    const X = self.XMLHttpRequest;
    if (X && X.prototype && X.prototype.open) {
      const open = X.prototype.open;
      X.prototype.open = function (method, url) { if (!sameOrigin(url)) throw new Error('Network access is blocked in the sandbox'); return open.apply(this, arguments); };
    }
  } catch (e) { /* ignore */ }
  try { self.WebSocket = function () { throw new Error('Network access is blocked in the sandbox'); }; } catch (e) { /* ignore */ }
  try { self.EventSource = function () { throw new Error('Network access is blocked in the sandbox'); }; } catch (e) { /* ignore */ }
  try { if (self.navigator && 'sendBeacon' in self.navigator) self.navigator.sendBeacon = function () { return false; }; } catch (e) { /* ignore */ }
})();

let api = null, loading = null, overflow = false;

function load() {
  if (api) return Promise.resolve(api);
  if (!loading) {
    loading = dotnet
      .withModuleConfig({ print: function () {}, printErr: function (t) { if (/StackOverflow/.test(t)) overflow = true; } })
      .create()
      .then(function (rt) { return rt.getAssemblyExports('AlooCs.dll'); })
      .then(function (ex) { api = ex.Program; api.Init(); return api; });
    loading.catch(function () { loading = null; });
  }
  return loading;
}
function fail(id, err) {
  self.postMessage({ id: id, type: 'error', error: 'The C# compiler could not start: ' + String((err && err.message) || err).slice(0, 300) });
}
function b64(buf) {
  let s = '';
  const u = new Uint8Array(buf);
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
function bytes(b64s) {
  const bin = atob(b64s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}
// A .NET exception is a runtime error ("trap") for the grader; output past the limit is "ole".
function kindOf(r) { return r.kind === 'ok' ? 'ok' : r.kind === 'outlimit' ? 'ole' : 'trap'; }

self.onmessage = function (e) {
  const m = e.data;
  if (m.cmd === 'compile') {
    load().then(function (a) {
      const r = JSON.parse(a.Compile(m.src, m.name || 'Program.cs'));
      const buf = r.ok ? bytes(r.asm) : null;
      self.postMessage({ id: m.id, type: 'compiled', ok: r.ok, stderr: r.stderr, ms: r.ms, wasm: buf }, buf ? [buf] : []);
    }).catch(function (err) { fail(m.id, err); });
  } else if (m.cmd === 'run') {
    load().then(function (a) {
      a.Load(b64(m.wasm));
      for (let k = 0; k < m.inputs.length; k++) {
        self.postMessage({ id: m.id, type: 'start', k: k });
        let r;
        try {
          r = JSON.parse(a.Run(m.inputs[k], m.outLimit || 65536));
        } catch (err) {
          // The runtime itself stopped (a stack overflow ends the whole .NET process): report it, then a new worker
          // takes the remaining tests.
          const what = overflow || /stack ?overflow/i.test(String(err && err.message)) ? 'StackOverflowException: the recursion never stops (stack overflow)' : 'the program crashed: ' + String((err && err.message) || err).slice(0, 300);
          self.postMessage({ id: m.id, type: 'result', k: k, kind: 'trap', exit: 0, trap: what, out: '', err: '', ms: 0 });
          self.postMessage({ id: m.id, type: 'restart', k: k });
          return;
        }
        self.postMessage({ id: m.id, type: 'result', k: k, kind: kindOf(r), exit: r.exit, trap: r.kind === 'ok' ? '' : r.err, out: r.out, err: r.kind === 'ok' ? r.err : '', ms: r.ms });
      }
      self.postMessage({ id: m.id, type: 'done' });
    }).catch(function (err) { fail(m.id, err); });
  }
};
