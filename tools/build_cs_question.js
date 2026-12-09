// Validate and build one Bagrut question (C#, docs/TRACKS.md "Bagrut"). Called by tools/build_exams.js for bNNN.
// A question directory holds meta.json, skeleton.cs, solution.cs, gen.py and wrong_*.cs (plausible mistakes).
// Checks: the given part (everything from the GIVEN line down: Main, the test reader, given methods) is identical in
// skeleton.cs and solution.cs; the stub is above it; recursion-only and no-arrays rules hold for the model solution;
// ~200 distinct tests; the solution compiles without warnings on .NET (Roslyn + CoreCLR, the reference) and in the
// browser's compiler (Roslyn + .NET in WebAssembly, run under Node) with identical output on every test; examples
// match; the empty skeleton fails most tests; every wrong_*.cs fails a test (or breaks the question's rule).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const P = require('./paths');
const rules = require('./site_rules');

const NATIVE = path.join(P.ROOT, 'csharp', 'Native', 'bin', 'Release', 'net8.0', 'Native.dll');
const CHECK = path.join(__dirname, 'cs_check.mjs');
const GIVEN = rules.CS_GIVEN;

function fail(msg) { const e = new Error(msg); e.isBuild = true; throw e; }
function normOut(s) { return s.replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, ''); }
function sigName(sig) { const m = /([A-Za-z_]\w*)\s*\(/.exec(sig || ''); return m ? m[1] : ''; }

// The reference: Roslyn on .NET itself (csharp/Native, built by tools/build_csharp.js).
function native(source, inputs, rel) {
  if (!fs.existsSync(NATIVE)) {
    // a fresh clone: the checker is not committed (csharp/.gitignore), and building it takes seconds
    const b = spawnSync('dotnet', ['build', '-c', 'Release', '-nologo'], { cwd: path.join(P.ROOT, 'csharp', 'Native'), encoding: 'utf8', maxBuffer: 64 << 20 });
    if (b.status !== 0 || !fs.existsSync(NATIVE)) fail(`${rel}: could not build the native C# checker (needs the .NET 8 SDK): ${(b.stdout || '').slice(-1500)}${(b.stderr || '').slice(-1500)}`);
  }
  // A run takes seconds. Now and then the .NET host stalls before it starts (no CPU used): stop it and try again.
  let r;
  for (let attempt = 1; attempt <= 3; attempt++) {
    r = spawnSync('dotnet', [NATIVE], { input: JSON.stringify({ source, file: 'Program.cs', inputs }), encoding: 'utf8', maxBuffer: 256 << 20, timeout: 120000 });
    if (r.signal !== 'SIGTERM') break;
    console.error(`${rel}: the native C# checker stalled (attempt ${attempt} of 3)`);
  }
  if (r.status !== 0) fail(`${rel}: the native C# checker failed (${r.status} ${r.signal || ''}):\n${(r.stdout || '').slice(0, 500)}${(r.stderr || '').slice(0, 1500)}`);
  return JSON.parse(r.stdout);
}
// The browser's compiler under Node. A runtime crash (stack overflow) ends the process: start again after it.
function browser(programs, inputs, timeoutMs) {
  const out = [];
  let rest = programs;
  while (rest.length) {
    const r = spawnSync('node', [CHECK], { input: JSON.stringify({ programs: rest, inputs }), encoding: 'utf8', maxBuffer: 256 << 20, timeout: timeoutMs || 600000 });
    if (r.signal === 'SIGTERM') return { timedOut: true, results: out };
    if (r.status !== 0) fail(`tools/cs_check.mjs failed (${r.status}):\n${(r.stderr || '').slice(0, 2000)}`);
    const j = JSON.parse(r.stdout);
    out.push(...j.programs);
    if (j.crashed < 0) break;
    rest = rest.slice(j.crashed + 1);
  }
  return { timedOut: false, results: out };
}

// An example's arguments as the method receives them, read from the typed input in parameter order:
// a chain or queue is "n, then n values" (a chain from its first node, a queue from its head), an int is one number.
function exampleArgs(signature, input) {
  const m = /\(([^)]*)\)/.exec(signature);
  if (!m) return null;
  const params = m[1].split(',').map((p) => p.trim()).filter(Boolean).map((p) => { const mm = /^(.*\S)\s+([A-Za-z_]\w*)$/.exec(p); return mm ? { type: mm[1].replace(/\s+/g, ''), name: mm[2] } : null; });
  const tok = String(input).trim().split(/\s+/).filter(Boolean);
  let pos = 0;
  const int = () => { if (pos >= tok.length || !/^-?\d+$/.test(tok[pos])) throw 0; return +tok[pos++]; };
  const list = () => { const n = int(); if (n < 0) throw 0; const v = []; for (let i = 0; i < n; i++) v.push(int()); return v; };
  try {
    const args = params.map((p) => {
      if (!p) throw 0;
      if (p.type === 'int') return p.name + ' = ' + int();
      if (p.type === 'Node<int>') { const v = list(); return p.name + ' = ' + (v.length ? v.join(' -> ') + ' -> null' : 'null'); }
      if (p.type === 'Queue<int>') return p.name + ' = [' + list().join(', ') + ']';
      if (p.type === 'Stack<int>') return p.name + ' = [' + list().join(', ') + ']';
      throw 0;
    });
    return pos === tok.length ? args : null;
  } catch (e) { return null; }
}

// The model answer shown on the results page: the student's part of solution.cs without the usings and the class line.
function modelAnswer(own) {
  let lines = own.replace(/\s+$/, '').split('\n');
  const i = lines.findIndex((l) => /^\s*public\s+(?:partial\s+)?class\s+Program\b/.test(l));
  if (i < 0) return own.trim();
  lines = lines.slice(i + 1);
  if (lines.length && lines[0].trim() === '{') lines = lines.slice(1);
  return lines.map((l) => l.replace(/^    /, '')).join('\n').trim();
}

function buildCsQuestion(qdir, qnum, T, exam, meta, rel) {
  const need = ['skeleton.cs', 'solution.cs', 'gen.py'];
  for (const f of need) if (!fs.existsSync(path.join(qdir, f))) fail(`${rel}: missing ${f}`);
  for (const k of ['title_en', 'title_he', 'statement_en', 'statement_he', 'signature', 'points', 'examples', 'topics', 'difficulty', 'source'])
    if (meta[k] === undefined) fail(`${rel}: meta.json missing "${k}"`);
  const skeleton = fs.readFileSync(path.join(qdir, 'skeleton.cs'), 'utf8');
  const solution = fs.readFileSync(path.join(qdir, 'solution.cs'), 'utf8');
  const fname = sigName(meta.signature);
  if (!/^public static /.test(meta.signature) || !fname) fail(`${rel}: signature is the method header as the Bagrut prints it: "public static bool IsMagic(Queue<int> q, int m)"`);
  if (!Number.isInteger(meta.difficulty) || meta.difficulty < 1 || meta.difficulty > T.levels) fail(`${rel}: difficulty must be 1..${T.levels}`);
  if (!Array.isArray(meta.examples) || meta.examples.length < 2) fail(`${rel}: need >= 2 examples`);
  if (/bagrut/i.test(meta.source) && !meta.source_ref) fail(`${rel}: a Bagrut question needs "source_ref" (sitting and question, e.g. "Summer 2024 · Q4")`);

  // structure: the given part is the same, the stub and the answer sit above it
  const sk = rules.csSplit(skeleton), so = rules.csSplit(solution);
  if (!sk || !so) fail(`${rel}: skeleton.cs and solution.cs need the line "${GIVEN}"`);
  if (sk.given.replace(/[ \t]+$/gm, '') !== so.given.replace(/[ \t]+$/gm, '')) fail(`${rel}: the given part (from "${GIVEN}" down) differs between skeleton.cs and solution.cs`);
  if (!/^using Unit4\.CollectionsLib;$/m.test(skeleton)) fail(`${rel}: skeleton.cs starts with "using Unit4.CollectionsLib;" like the course's programs`);
  const header = meta.signature.replace(/\s+/g, ' ').trim();
  if (sk.own.replace(/\s+/g, ' ').indexOf(header) < 0) fail(`${rel}: skeleton.cs must contain the method header exactly as in "signature": ${header}`);
  if (so.own.replace(/\s+/g, ' ').indexOf(header) < 0) fail(`${rel}: solution.cs must define ${header}`);
  if (!/Write your code here/.test(sk.own)) fail(`${rel}: the stub says "// Write your code here (you can change the next line):"`);
  if (!/static void Main\s*\(/.test(sk.given)) fail(`${rel}: Main belongs to the given part`);
  const solRules = rules.cs(solution, skeleton, meta);
  if (solRules.length) fail(`${rel}: the site's rules check flags solution.cs: ${solRules.join(' | ')}`);

  // tests
  const g = spawnSync('python3', ['-I', path.join(qdir, 'gen.py')], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 60000 });
  if (g.status !== 0) fail(`${rel}: gen.py failed:\n${g.stderr}`);
  let inputs;
  try { inputs = JSON.parse(g.stdout); } catch (e) { fail(`${rel}: gen.py must print a JSON list of input strings`); }
  if (!Array.isArray(inputs) || inputs.some((x) => typeof x !== 'string')) fail(`${rel}: gen.py output must be a JSON list of strings`);
  const uniq = [...new Set(inputs)];
  if (uniq.length < 150) fail(`${rel}: only ${uniq.length} distinct tests (need >= 150, aim for ~200)`);
  if (uniq.length > 260) fail(`${rel}: ${uniq.length} tests (max 260)`);
  const bytes = uniq.reduce((a, s) => a + s.length, 0);
  if (bytes > 400000) fail(`${rel}: tests too large (${bytes} bytes of input; keep under 400KB)`);

  // the reference on .NET: compiles without warnings, every test runs cleanly
  const exIn = meta.examples.map((e) => e.input);
  const ref = native(solution, uniq.concat(exIn), rel);
  if (!ref.ok) fail(`${rel}: solution.cs does not compile:\n${ref.stderr}`);
  if (ref.stderr.trim()) fail(`${rel}: compiler warnings in solution.cs:\n${ref.stderr}`);
  ref.results.forEach((r, k) => {
    if (r.kind !== 'ok') fail(`${rel}: the reference fails (${r.kind}) on input:\n${(uniq.concat(exIn)[k] || '').slice(0, 300)}\n${r.err.slice(0, 800)}`);
  });
  const expected = ref.results.slice(0, uniq.length).map((r) => normOut(r.out));
  expected.forEach((o, k) => { if (o === '') fail(`${rel}: empty expected output for input:\n${uniq[k].slice(0, 200)}`); });
  meta.examples.forEach((ex, k) => {
    const got = normOut(ref.results[uniq.length + k].out);
    if (got !== normOut(ex.output)) fail(`${rel}: example output mismatch. input:\n${ex.input}\nmeta says: ${ex.output}\nreference prints: ${got}`);
  });

  // the browser's compiler: the same answers, fast enough; the skeleton compiles and fails most tests
  const b = browser([{ name: 'Program.cs', source: solution }, { name: 'Program.cs', source: skeleton }], uniq);
  if (b.timedOut) fail(`${rel}: the browser compiler timed out on solution.cs or skeleton.cs`);
  const [bs, bk] = b.results;
  if (!bs.ok) fail(`${rel}: solution.cs fails in the browser compiler:\n${bs.stderr}`);
  if (!bk || !bk.ok) fail(`${rel}: skeleton.cs does not compile in the browser compiler:\n${bk ? bk.stderr : '(crashed)'}`);
  let maxMs = 0, sumMs = 0;
  bs.results.forEach((r, k) => {
    if (r.kind !== 'ok') fail(`${rel}: browser run ${r.kind} on input:\n${uniq[k].slice(0, 300)}\n${r.err.slice(0, 500)}`);
    if (normOut(r.out) !== expected[k]) fail(`${rel}: browser output differs from .NET on input:\n${uniq[k].slice(0, 300)}\n.NET: ${expected[k].slice(0, 200)}\nbrowser: ${r.out.slice(0, 200)}`);
    maxMs = Math.max(maxMs, r.ms); sumMs += r.ms;
  });
  if (maxMs > 250) fail(`${rel}: the slowest test takes ${maxMs.toFixed(0)} ms in the browser compiler (max 250): make the large tests smaller`);
  if (sumMs > 8000) fail(`${rel}: all tests together take ${(sumMs / 1000).toFixed(1)} s in the browser compiler (max 8 s)`);
  // The answer is the first line of the output (true/false, a number, a chain; the lines after it show that a structure
  // was kept). The site gives 0 to an answer that prints the same first line on every test (return false;), which is
  // only fair if the tests expect different answers; a true/false question needs both in good measure.
  const firsts = expected.map((o) => o.split('\n')[0]);
  const boolQ = firsts.every((x) => x === 'true' || x === 'false');
  if (boolQ) {
    const t = firsts.filter((x) => x === 'true').length / firsts.length;
    if (t < 0.35 || t > 0.65) fail(`${rel}: ${Math.round(t * 100)}% of the tests expect true: keep true and false each between 35% and 65%`);
  } else {
    const distinctFirst = new Set(firsts).size;
    if (distinctFirst < Math.min(4, expected.length)) fail(`${rel}: only ${distinctFirst} distinct answers across tests — generator too weak`);
  }
  const stubPass = bk.results.filter((r, k) => r.kind === 'ok' && normOut(r.out) === expected[k]).length;
  if (stubPass > expected.length * (boolQ ? 0.65 : 0.5)) fail(`${rel}: the empty skeleton already passes ${stubPass}/${expected.length} tests — tests are too weak`);

  // plausible mistakes must be caught by a test (or by the question's rule: a loop, an array)
  const mutantReport = [];
  for (const f of fs.readdirSync(qdir).filter((f) => /^wrong.*\.cs$/.test(f)).sort()) {
    const src = fs.readFileSync(path.join(qdir, f), 'utf8');
    if (rules.cs(src, skeleton, meta).some((w) => /0 points/.test(w))) { mutantReport.push(`${f} flagged by the rules`); continue; }
    const mb = browser([{ name: 'Program.cs', source: src }], uniq, 120000);
    if (mb.timedOut) { mutantReport.push(`${f} caught (time limit)`); continue; }
    const m = mb.results[0];
    if (!m.ok) fail(`${rel}: ${f} does not compile:\n${m.stderr}`);
    const failed = expected.filter((o, k) => { const r = m.results[k]; return !r || r.kind !== 'ok' || normOut(r.out) !== o; }).length;
    if (failed === 0) fail(`${rel}: mutant ${f} passes ALL tests — add tests that catch this bug`);
    mutantReport.push(`${f} caught by ${failed}`);
  }
  if (!mutantReport.length) fail(`${rel}: add 1-3 wrong_*.cs (plausible mistakes the tests must catch)`);

  const examples = meta.examples.map((e) => {
    const args = e.args || exampleArgs(meta.signature, e.input);
    if (!args) fail(`${rel}: cannot show the example input "${e.input.slice(0, 60)}" as arguments of ${fname}: give "args": ["q = [1, 2]", "x = 3"]`);
    return { input: e.input, output: normOut(e.output), args, explain_en: e.explain_en || '', explain_he: e.explain_he || '' };
  });
  const tests = uniq.map((i, k) => ({ i, o: expected[k] }));
  const outDist = {};
  for (const t of tests) outDist[t.o.length > 12 ? 'long' : t.o] = (outDist[t.o.length > 12 ? 'long' : t.o] || 0) + 1;
  return {
    q: {
      n: qnum, ...meta, kind: 'code', lang: 'cs', fn: fname, examples, skeleton, solution: modelAnswer(so.own), solution_full: solution, tests,
    },
    report: `${rel}: ${tests.length} tests, ${bytes} B input, stub passes ${stubPass}, slowest browser run ${maxMs.toFixed(1)}ms (all ${(sumMs / 1000).toFixed(1)}s), mutants [${mutantReport.join('; ')}], outputs ${JSON.stringify(outDist).slice(0, 120)}`,
  };
}

module.exports = { buildCsQuestion, exampleArgs };
