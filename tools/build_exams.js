#!/usr/bin/env node
// Validate + build exams into public/exams/<id>.json.
// Usage: node tools/build_exams.js --all                 (every exam in content/)
//        node tools/build_exams.js content/e03 [f01 ...] (whole exams)
//        node tools/build_exams.js content/e03/q2        (one question: validate and report, writes nothing)
// The folder's first letter is the track (docs/CONTENT_SPEC.md): e = midterm, f = final, i = interview, p = alooCode,
// b = Bagrut (C#: tools/build_cs_question.js), y/z = physics.
// A question directory holds: meta.json, skeleton.c, solution.c, gen.py, wrong_*.c (plausible bugs).
// Checks: course-format skeleton, main unchanged, no forbidden library calls, ~200 distinct tests (a complexity
// question has one test per answer), reference solution identical under gcc (+ASan/UBSan) and the in-browser
// compiler, examples correct, empty stub fails most tests, every wrong_*.c fails at least one test, a source on
// every question (and companies on interview questions), and no loops where the question allows recursion only.
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const W = require('./wcc');
const katex = require('katex');
const rulesCheck = require('./site_rules');
const P = require('./paths');
const { buildCsQuestion } = require('./build_cs_question');

const ROOT = P.ROOT;
const FORBIDDEN = ['strlen', 'strcpy', 'strcmp', 'strcat', 'strncpy', 'strncmp', 'strchr', 'strstr', 'memset', 'memcpy',
  'pow', 'sqrt', 'abs', 'labs', 'llabs', 'fabs', 'floor', 'ceil', 'round', 'log', 'exp', 'qsort', 'atoi', 'atol', 'strtol',
  'isdigit', 'isalpha', 'islower', 'isupper', 'isspace', 'tolower', 'toupper', 'sprintf', 'sscanf', 'gets', 'puts', 'getchar', 'putchar',
  'calloc', 'realloc', 'rand', 'srand'];

// Per track (docs/TRACKS.md): subject, questions per exam (a number, or [min, max]), the function name (plus the
// question number; alooCode problems name theirs in exam.json "fn") and the highest level.
const TRACKS = {
  e: { track: 'midterm', subject: 'cs', questions: 3, fn: 'midterm_quiz_q', levels: 4, re: /^e\d\d$/ },
  f: { track: 'final', subject: 'cs', questions: 4, fn: 'exam_q', levels: 4, re: /^f\d\d$/ },
  i: { track: 'interview', subject: 'cs', questions: 2, fn: 'interview_q', levels: 3, re: /^i\d\d$/ },
  p: { track: 'code', subject: 'cs', questions: 1, fn: null, levels: 3, re: /^p\d{3}$/ },
  // Course quizzes: the course's weekly multiple-choice quizzes, one exam per topic, in the course's own Hebrew.
  // Homework: the course's homework sets, one folder per set (h01 = HW1), each question its own program or function,
  // graded like Gradescope (docs/TRACKS.md): output byte for byte, main returns 0.
  h: { track: 'hw', subject: 'cs', questions: [1, 4], fn: null, levels: 1, re: /^h\d\d$/ },
  q: { track: 'quiz', subject: 'cs', questions: [1, 12], fn: null, levels: 4, re: /^q\d\d$/, choiceOnly: true },
  // Bagrut (C#), two tabs: b = practice questions written for aloo, r = questions retold from real Bagrut papers.
  b: { track: 'bagrut', subject: 'bagrut', questions: [1, 3], fn: null, levels: 4, re: /^b\d{3}$/, lang: 'cs' },
  r: { track: 'bagrut-papers', subject: 'bagrut', questions: [1, 3], fn: null, levels: 4, re: /^r\d{3}$/, lang: 'cs' },
  y: { track: 'physics-final', subject: 'physics', questions: [4, 20], fn: null, levels: 4, re: /^y\d\d$/, choiceOnly: true },
  z: { track: 'physics-midterm', subject: 'physics', questions: [4, 12], fn: null, levels: 4, re: /^z\d\d$/, choiceOnly: true },
};
const ID_RE = /^(?:[efhiqyz]\d\d|[pbr]\d{3})$/;
function trackOf(id) { const T = TRACKS[id[0]]; if (!T || !T.re.test(id)) fail(`${id}: exam folders are eNN (midterm), fNN (final), iNN (interview), pNNN (alooCode), qNN (course quiz), hNN (homework set), bNNN (Bagrut practice, C#), rNNN (Bagrut papers, C#), yNN (physics final) or zNN (physics midterm)`); return T; }
// A source is a plain name ("Technion", "Claude", "LeetCode"): no links, no file names.
function plainName(v) { return typeof v === 'string' && v.trim() && v.length <= 60 && !/https?:|www\.|\.(c|h|pdf|txt|zip|json)\b/i.test(v); }
// Loops are found in the code that is not part of the skeleton (main and given helpers are skipped).
function ownCode(src, skeleton) {
  let code = stripComments(src);
  const given = stripComments(skeleton);
  const re = /(^|\n)[^\n;{}()]*\b([A-Za-z_]\w*)\s*\([^;{]*\)\s*\{/g;
  let m;
  while ((m = re.exec(given))) {
    const f = extractFunction(given, m[2]), own = f && extractFunction(code, m[2]);
    if (own && own.replace(/\s+/g, '') === f.replace(/\s+/g, '')) code = code.replace(own, ' ');
  }
  return code;
}

function fail(msg) { const e = new Error(msg); e.isBuild = true; throw e; }

function extractFunction(src, name) {
  // returns the full text of `... name(...) { ... }` (definition, not prototype)
  const re = new RegExp('(^|\\n)([^\\n;{}]*\\b' + name + '\\s*\\([^;{]*\\)\\s*\\{)', 'g');
  let m, last = null;
  while ((m = re.exec(src))) last = m;
  if (!last) return null;
  const start = last.index + last[1].length;
  let i = src.indexOf('{', start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  return null;
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ').replace(/"(\\.|[^"\\])*"/g, '""').replace(/'(\\.|[^'\\])*'/g, "''");
}

function normOut(s) { return s.replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, ''); }

function buildQuestion(qdir, qnum, T, exam) {
  const rel = path.relative(ROOT, qdir);
  T = T || trackOf(path.basename(path.dirname(qdir)));
  if (!exam) { const ej = path.join(path.dirname(qdir), 'exam.json'); exam = fs.existsSync(ej) ? JSON.parse(fs.readFileSync(ej, 'utf8')) : {}; }
  if (!fs.existsSync(path.join(qdir, 'meta.json'))) fail(`${rel}: missing meta.json`);
  const meta = JSON.parse(fs.readFileSync(path.join(qdir, 'meta.json'), 'utf8'));
  if (meta.kind === 'choice') return buildChoice(qdir, qnum, T, meta, rel);
  if (T.choiceOnly) fail(`${rel}: a ${T.track} has multiple-choice questions only ("kind": "choice")`);
  if (T.lang === 'cs') return buildCsQuestion(qdir, qnum, T, exam, meta, rel);
  const need = ['skeleton.c', 'solution.c', 'gen.py'];
  for (const f of need) if (!fs.existsSync(path.join(qdir, f))) fail(`${rel}: missing ${f}`);
  const skeleton = fs.readFileSync(path.join(qdir, 'skeleton.c'), 'utf8');
  const solution = fs.readFileSync(path.join(qdir, 'solution.c'), 'utf8');
  const hw = T.track === 'hw', whole = !!meta.whole_program;
  if (hw && !meta.hw) fail(`${rel}: a homework question sets "hw": true (the site's homework rules and grading)`);
  if (hw && !meta.exact) fail(`${rel}: a homework question is graded like Gradescope: set "exact": true`);
  if (whole && !hw) fail(`${rel}: only homework asks for a whole program ("whole_program")`);
  if (!T.fn && !exam.fn && !meta.fn && !whole) fail(`${rel}: an alooCode problem names its function in exam.json ("fn": "twoSum"); a homework question in meta.json`);
  const fname = whole ? 'main' : meta.fn || exam.fn || (exam.fn_prefix || T.fn) + qnum;
  // exact (homework): the expected output is kept byte for byte, as Gradescope compares it
  const outOf = meta.exact ? (s) => String(s).replace(/\r/g, '') : normOut;
  const same = meta.exact ? (a, b) => outOf(a) === outOf(b) : (a, b) => normOut(a) === normOut(b);
  const kind = meta.kind || 'code';

  for (const k of ['title_en', 'title_he', 'statement_en', 'statement_he', 'signature', 'points', 'examples', 'topics', 'difficulty', 'source'])
    if (meta[k] === undefined) fail(`${rel}: meta.json missing "${k}"`);
  if (!['code', 'complexity'].includes(kind)) fail(`${rel}: kind must be "code", "complexity" or "choice"`);
  if (!meta.signature.includes(fname)) fail(`${rel}: signature must use ${fname}`);
  if (!Number.isInteger(meta.difficulty) || meta.difficulty < 1 || meta.difficulty > T.levels) fail(`${rel}: difficulty must be 1..${T.levels} for a ${T.track}`);
  if (!plainName(meta.source)) fail(`${rel}: "source" must be a plain name like "Technion", "Claude" or "LeetCode" (no links or file names)`);
  if (meta.source_ref !== undefined && !plainName(meta.source_ref)) fail(`${rel}: "source_ref" must be short plain text (no links or file names)`);
  if (/technion/i.test(meta.source) && !meta.source_ref) fail(`${rel}: a Technion question needs "source_ref" (semester, moed, question)`);
  if (T.track === 'interview' && (!Array.isArray(meta.companies) || !meta.companies.length || !meta.companies.every(plainName))) fail(`${rel}: an interview question needs "companies": ["Amazon", ...]`);
  if (kind === 'complexity') {
    if (!Array.isArray(meta.parts) || meta.parts.length < 2 || meta.parts.length > 12 || !meta.parts.every(p => p && p.en && p.he)) fail(`${rel}: a complexity question needs "parts": [{"en": "f1: time", "he": "..."}, ...] (2-12)`);
    if (!Array.isArray(meta.examples)) fail(`${rel}: examples must be a list (empty for a complexity question)`);
  } else if (!Array.isArray(meta.examples) || meta.examples.length < 2) fail(`${rel}: need >= 2 examples`);

  // skeleton/solution structural checks
  const skMain = extractFunction(skeleton, 'main'), soMain = extractFunction(solution, 'main');
  if (!skMain || !soMain) fail(`${rel}: main() not found`);
  if (!whole && skMain.replace(/\s+/g, ' ') !== soMain.replace(/\s+/g, ' ')) fail(`${rel}: main() in solution.c differs from skeleton.c`);
  // homework has no "I don't know" (Gradescope gives nothing for it); the course's exams do
  if (!hw && !skeleton.includes('printIDontKnow')) fail(`${rel}: skeleton must define printIDontKnow`);
  if (!hw && !skeleton.includes('// printIDontKnow();')) fail(`${rel}: skeleton main must contain the commented-out "// printIDontKnow();" line`);
  if (hw && /printIDontKnow/.test(skeleton)) fail(`${rel}: a homework skeleton has no printIDontKnow`);
  if (!extractFunction(skeleton, fname)) fail(`${rel}: skeleton missing stub definition of ${fname}`);
  const solFn = extractFunction(solution, fname);
  if (!solFn) fail(`${rel}: solution missing ${fname}`);
  const code = stripComments(whole ? solution : solution.replace(skMain, ''));
  if (meta.allow !== undefined && (!Array.isArray(meta.allow) || !meta.allow.every(f => FORBIDDEN.includes(f)))) fail(`${rel}: "allow" lists library functions this question permits, e.g. ["strlen"]`);
  // Homework allows all of stdio.h/stdlib.h/stdbool.h (calloc, qsort, …); the hw-aware rulesCheck
  // below is the authority there. The generic blacklist is for exam tracks (only printf/scanf).
  if (!hw) for (const f of FORBIDDEN) if (!(meta.allow || []).includes(f) && new RegExp('\\b' + f + '\\s*\\(').test(code)) fail(`${rel}: solution uses forbidden library function ${f}()`);
  // Static *variables* are caught by the site's rules check below (it allows static functions,
  // which course skeletons legitimately use for the provided I/O helpers).
  const solRules = rulesCheck(solution, skeleton, meta);
  if (solRules.length) fail(`${rel}: the site's rules check flags solution.c: ${solRules.join(' | ')}`);
  if (meta.no_loops && /\b(for|while|do)\b/.test(ownCode(solution, skeleton))) fail(`${rel}: no_loops is set but solution.c uses a loop`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aloo-'));
  try {
    // gen.py -> inputs
    const g = spawnSync('python3', ['-I', path.join(qdir, 'gen.py')], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 60000 });
    if (g.status !== 0) fail(`${rel}: gen.py failed:\n${g.stderr}`);
    let inputs;
    try { inputs = JSON.parse(g.stdout); } catch (e) { fail(`${rel}: gen.py must print a JSON list of input strings`); }
    if (!Array.isArray(inputs) || inputs.some(x => typeof x !== 'string')) fail(`${rel}: gen.py output must be a JSON list of strings`);
    const uniq = [...new Set(inputs)];
    if (kind === 'complexity') {
      if (uniq.join(',') !== meta.parts.map((_, i) => String(i + 1)).join(',')) fail(`${rel}: a complexity question's gen.py prints ["1", ..., "${meta.parts.length}"], one test per part`);
    } else {
      if (uniq.length < 150) fail(`${rel}: only ${uniq.length} distinct tests (need >= 150, aim for ~200)`);
      if (uniq.length > 260) fail(`${rel}: ${uniq.length} tests (max 260)`);
    }
    const bytes = uniq.reduce((a, s) => a + s.length, 0);
    if (bytes > 400000) fail(`${rel}: tests too large (${bytes} bytes of input; keep under 400KB)`);

    // gcc reference with sanitizers
    const exe = path.join(tmp, 'ref');
    const cc = spawnSync('gcc', ['-std=c99', '-O1', '-Wall', '-Wextra', '-fsanitize=address,undefined', '-fno-sanitize-recover=all', '-o', exe, path.join(qdir, 'solution.c')], { encoding: 'utf8' });
    if (cc.status !== 0) fail(`${rel}: gcc failed:\n${cc.stderr}`);
    if (/warning/.test(cc.stderr)) fail(`${rel}: gcc warnings in solution.c:\n${cc.stderr}`);
    const skc = spawnSync('gcc', ['-std=c99', '-fsyntax-only', path.join(qdir, 'skeleton.c')], { encoding: 'utf8' });
    if (skc.status !== 0) fail(`${rel}: skeleton.c does not compile with gcc:\n${skc.stderr}`);

    const runGcc = (input) => {
      let r = spawnSync(exe, [], { input, encoding: 'utf8', timeout: 10000, maxBuffer: 16 << 20 });
      // ASan on macOS occasionally stalls at process start under load: retry a timed-out run once (a real hang times out again and fails).
      if (r.signal === 'SIGTERM') r = spawnSync(exe, [], { input, encoding: 'utf8', timeout: 10000, maxBuffer: 16 << 20 });
      if (r.status !== 0 || r.signal) fail(`${rel}: reference crashed/exit ${r.status} ${r.signal || ''} on input:\n${input.slice(0, 300)}\n${(r.stderr || '').slice(0, 1500)}`);
      return r.stdout;
    };

    // in-browser compiler
    const wsk = W.compile(skeleton);
    if (!wsk.ok) fail(`${rel}: skeleton.c fails in browser compiler:\n${wsk.stderr}`);
    const wc = W.compile(solution);
    if (!wc.ok) fail(`${rel}: solution.c fails in browser compiler:\n${wc.stderr}`);

    const tests = [];
    let maxMs = 0, sumMs = 0;
    for (const input of uniq) {
      const exp = runGcc(input);
      const w = W.exec(wc.module, input);
      if (w.kind !== 'ok') fail(`${rel}: browser run ${w.kind} (${w.trap}) on input:\n${input.slice(0, 300)}`);
      if (meta.exact && w.exitCode !== 0) fail(`${rel}: the browser run's main returned ${w.exitCode} on input:\n${input.slice(0, 300)}`);
      if (!same(w.stdout, exp)) fail(`${rel}: browser output differs from gcc on input:\n${input.slice(0, 300)}\ngcc: ${exp.slice(0, 200)}\nwasm: ${w.stdout.slice(0, 200)}`);
      if (normOut(exp) === '') fail(`${rel}: empty expected output for input:\n${input.slice(0, 200)}`);
      maxMs = Math.max(maxMs, w.ms); sumMs += w.ms;
      tests.push({ i: input, o: outOf(exp) });
    }
    // the browser grades every test within 1 s and a question within 25 s, on slower machines than this one
    if (maxMs > 250) fail(`${rel}: the slowest test takes ${maxMs.toFixed(0)} ms in the browser compiler (max 250): make the large tests smaller`);
    if (sumMs > 8000) fail(`${rel}: all tests together take ${(sumMs / 1000).toFixed(1)} s in the browser compiler (max 8 s)`);
    // examples must match reference
    for (const ex of meta.examples) {
      const exp = outOf(runGcc(ex.input));
      if (exp !== outOf(ex.output)) fail(`${rel}: example output mismatch. input:\n${ex.input}\nmeta says: ${ex.output}\nreference prints: ${exp}`);
    }
    // degenerate test sets: all outputs identical is suspicious
    const distinctOut = new Set(tests.map(t => t.o)).size;
    if (meta.two_answers !== undefined) {
      // a homework program whose spec allows exactly two outputs (yes / no): both must appear, each in at least 30% of the tests
      if (meta.two_answers !== true || !(hw && whole)) fail(`${rel}: two_answers is only for whole-program homework questions, and must be true`);
      if (distinctOut !== 2) fail(`${rel}: two_answers, but the tests have ${distinctOut} distinct expected outputs`);
      for (const o of new Set(tests.map(t => t.o))) {
        const n = tests.filter(t => t.o === o).length;
        if (n < tests.length * 0.3) fail(`${rel}: two_answers, but one answer is expected in only ${n}/${tests.length} tests (min 30%)`);
      }
    } else if (distinctOut < Math.min(kind === 'complexity' ? 2 : 4, tests.length)) fail(`${rel}: only ${distinctOut} distinct expected outputs across tests — generator too weak`);
    // the stub skeleton must fail most tests
    const stubPass = tests.filter(t => { const r = W.exec(wsk.module, t.i); return same(r.stdout, t.o) && (!meta.exact || r.exitCode === 0); }).length;
    if (stubPass > tests.length * 0.5) fail(`${rel}: the empty skeleton already passes ${stubPass}/${tests.length} tests — tests are too weak`);
    // plausible-bug mutants (wrong*.c) must be caught by at least one test
    const mutantReport = [];
    for (const f of fs.readdirSync(qdir).filter(f => /^wrong.*\.c$/.test(f)).sort()) {
      const mc = W.compile(fs.readFileSync(path.join(qdir, f), 'utf8'));
      if (!mc.ok) fail(`${rel}: ${f} does not compile:\n${mc.stderr}`);
      const failed = tests.filter(t => { const r = W.exec(mc.module, t.i); return r.kind !== 'ok' || !same(r.stdout, t.o) || (meta.exact && r.exitCode !== 0); }).length;
      // A mutant that changes a read-only array can print the right answers: the site's rules check must flag it instead.
      if (failed === 0 && meta.readonly_array && rulesCheck(fs.readFileSync(path.join(qdir, f), 'utf8'), skeleton, meta).some(w => /^Changes /.test(w))) { mutantReport.push(`${f} flagged: changes the array`); continue; }
      if (failed === 0) fail(`${rel}: mutant ${f} passes ALL tests — add tests that catch this bug`);
      mutantReport.push(`${f} caught by ${failed}`);
    }
    const outDist = {};
    for (const t of tests) outDist[t.o.length > 12 ? 'long' : t.o] = (outDist[t.o.length > 12 ? 'long' : t.o] || 0) + 1;
    const held = exam.solutions_after && new Date() < new Date(exam.solutions_after + 'T00:00:00');
    return {
      q: {
        n: qnum, ...meta, kind, skeleton, solution: held ? '' : whole ? solution : solFn, ...(held ? {} : { solution_full: solution }),
        examples: meta.examples.map(e => ({ input: e.input, output: outOf(e.output), explain_en: e.explain_en || '', explain_he: e.explain_he || '' })),
        tests
      },
      report: `${rel}: ${tests.length} tests, ${bytes} B input, stub passes ${stubPass}, slowest wasm run ${maxMs.toFixed(1)}ms, mutants [${mutantReport.join('; ') || 'none'}], outputs ${JSON.stringify(outDist).slice(0, 160)}`
    };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// Multiple choice (docs/TRACKS.md): one or more parts, each with options and the index of the right one ("bigO" for
// the finals' complexity letters a-z). Formulas are TeX between $...$ (inline) or $$...$$ (display), turned into MathML
// here, so the page needs no math library; a literal dollar sign is \$. Figures sit next to meta.json.
function buildChoice(qdir, qnum, T, meta, rel) {
  const examId = path.basename(path.dirname(qdir));
  for (const k of ['title_en', 'title_he', 'statement_en', 'statement_he', 'points', 'topics', 'difficulty', 'source', 'parts'])
    if (meta[k] === undefined) fail(`${rel}: meta.json missing "${k}"`);
  if (!Number.isInteger(meta.difficulty) || meta.difficulty < 1 || meta.difficulty > T.levels) fail(`${rel}: difficulty must be 1..${T.levels} for a ${T.track}`);
  if (!plainName(meta.source)) fail(`${rel}: "source" must be a plain name like "Technion" or "Claude"`);
  if (meta.source_ref !== undefined && !plainName(meta.source_ref)) fail(`${rel}: "source_ref" must be short plain text`);
  if (/technion/i.test(meta.source) && !meta.source_ref) fail(`${rel}: a Technion question needs "source_ref" (semester, moed, question)`);
  if (!Array.isArray(meta.parts) || !meta.parts.length || meta.parts.length > 12) fail(`${rel}: "parts" is a list of 1-12 parts`);
  const math = [];
  const tex = (str, field) => {
    if (typeof str !== 'string') return '';
    return str.replace(/\\\$/g, '\u0002').replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (m, d, i) => {
      let html;
      // \vec as a stretchy arrow: browsers draw the combining-arrow accent of KaTeX's \vec badly in MathML.
      try { html = katex.renderToString((d || i).trim(), { output: 'mathml', displayMode: !!d, throwOnError: true, strict: 'ignore', macros: { '\\vec': '\\overrightarrow{#1}' } }); }
      catch (e) { fail(`${rel}: formula in ${field} does not parse: ${m.slice(0, 80)}\n${e.message}`); }
      // A sign right after "=", "(" or another operator is unary, as TeX sets it ("= −V", "(−½)"); MathML would
      // space it like a subtraction because it is not the first child of its row. After a closing bracket it stays binary.
      html = html.replace(/(<mo(?: [^>]*)?>([^<]*)<\/mo>)<mo>([−+±∓])<\/mo>/g, (all, prev, x, op) => (/^[)\]}|‖⟩!′″]$/.test(x) ? all : `${prev}<mo form="prefix">${op}</mo>`));
      // \left| \right| come out as U+2223 "divides", which MathML spaces like a relation and does not stretch:
      // use | and ‖ with a thin gap inside only, so |F| and |a/b| hug their content like on paper.
      const bar = (c) => (c === '∣' ? '|' : '‖');
      html = html.replace(/<mrow><mo fence="true">([∣∥])<\/mo>/g, (a, c) => `<mrow><mo fence="true" lspace="0em" rspace="0.17em">${bar(c)}</mo>`)
        .replace(/<mo fence="true">([∣∥])<\/mo><\/mrow>/g, (a, c) => `<mo fence="true" lspace="0.17em" rspace="0em">${bar(c)}</mo></mrow>`);
      math.push(html);
      return '\u0001' + (math.length - 1) + '\u0001';
    }).replace(/\u0002/g, '$');
  };
  const parts = meta.parts.map((p, i) => {
    const where = `part ${i + 1}`;
    let options, answer = p.answer;
    if (p.options === 'bigO') {
      if (typeof answer === 'string') answer = answer.charCodeAt(0) - 97;
      if (!Number.isInteger(answer) || answer < 0 || answer > 25) fail(`${rel}: ${where}: a bigO answer is a letter a-z`);
      options = 'bigO';
    } else {
      if (!Array.isArray(p.options) || p.options.length < 2 || p.options.length > 10) fail(`${rel}: ${where}: 2-10 options`);
      options = p.options.map((o, k) => {
        if (!o || (!o.en && !o.he)) fail(`${rel}: ${where}: option ${k + 1} needs "en" and "he"`);
        return { en: tex(o.en || o.he, where), he: tex(o.he || o.en, where) };
      });
      // Several right options (the official key accepted more than one): "answer": [1, 4].
      const ok = (v) => Number.isInteger(v) && v >= 0 && v < options.length;
      if (Array.isArray(answer) ? !(answer.length >= 2 && answer.every(ok) && new Set(answer).size === answer.length) : !ok(answer)) fail(`${rel}: ${where}: "answer" is the 0-based index of the right option (or a list of them)`);
      if (new Set(p.options.map((o) => (o.en || o.he).trim())).size !== p.options.length) fail(`${rel}: ${where}: two options are the same`);
    }
    return { prompt_en: tex(p.prompt_en || '', where), prompt_he: tex(p.prompt_he || p.prompt_en || '', where), options, answer };
  });
  const figureSizes = [];
  const figures = (meta.figures || []).map((f, k) => {
    const src = path.join(qdir, f);
    if (!/^[\w.-]+\.(png|jpe?g|svg|webp)$/i.test(f) || !fs.existsSync(src)) fail(`${rel}: figure ${f} is missing (PNG, JPG, SVG or WebP next to meta.json)`);
    if (fs.statSync(src).size > 600 * 1024) fail(`${rel}: figure ${f} is over 600 KB; make it smaller`);
    const name = `q${qnum}-${k + 1}${path.extname(f).toLowerCase()}`;
    const dir = path.join(P.PUBLIC, 'exams', 'img', examId);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(src, path.join(dir, name));
    figureSizes.push(displaySize(imageSize(fs.readFileSync(src))));
    return `exams/img/${examId}/${name}`;
  });
  const q = {
    n: qnum, kind: 'choice', title_en: meta.title_en, title_he: meta.title_he, points: meta.points, topics: meta.topics,
    difficulty: meta.difficulty, source: meta.source, source_ref: meta.source_ref,
    statement_en: tex(meta.statement_en, 'statement_en'), statement_he: tex(meta.statement_he, 'statement_he'),
    explanation_en: tex(meta.explanation_en || '', 'explanation_en'), explanation_he: tex(meta.explanation_he || '', 'explanation_he'),
    parts, figures, math, examples: [], tests: [], skeleton: '', solution: '', signature: '',
  };
  // The page puts width/height on each figure so the layout does not jump when it loads (see figure_sizes in src/app.js).
  if (figureSizes.some(Boolean)) q.figure_sizes = figureSizes;
  return { q, report: `${rel}: multiple choice, ${parts.length} part(s), ${figures.length} figure(s), ${math.length} formula(s)` };
}

// Pixel size of a PNG, JPEG or WebP from its header, or of an SVG from the width and height on its <svg> tag (null if unknown).
function imageSize(buf) {
  try {
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      for (let i = 2; i + 9 < buf.length;) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
    if (buf.length > 30 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
      const k = buf.toString('latin1', 12, 16);
      if (k === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
      if (k === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
      if (k === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    }
    const head = buf.toString('utf8', 0, Math.min(buf.length, 2000));
    const tag = head.match(/<svg\b[^>]*>/);
    if (tag) {
      const w = tag[0].match(/\swidth="(\d+(?:\.\d+)?)(?:px)?"/), h = tag[0].match(/\sheight="(\d+(?:\.\d+)?)(?:px)?"/);
      if (w && h) return [Math.round(Number(w[1])), Math.round(Number(h[1]))];
    }
  } catch (e) { /* fall through */ }
  return null;
}
// The size the figure is drawn at: the page shows it at most 360 px high (.q-figs img in src/style.css), so the
// attributes carry that size, which keeps the look exactly as before while the browser can hold the space.
function displaySize(size) {
  if (!size || !size[0] || !size[1]) return null;
  const [w, h] = size;
  return h > 360 ? [Math.max(1, Math.round(w * 360 / h)), 360] : [w, h];
}

function buildExam(edir) {
  const id = path.basename(edir);
  const T = trackOf(id);
  const exam = JSON.parse(fs.readFileSync(path.join(edir, 'exam.json'), 'utf8'));
  for (const k of ['title_en', 'title_he', 'subtitle_en', 'duration_min', 'difficulty']) if (exam[k] === undefined) fail(`${id}: exam.json missing "${k}"`);
  // Categories (shown by src/app.js CATEGORIES): add a new one in both places.
  if (exam.category !== undefined && !['predicted', 'midterm-winter-2026', 'course'].includes(exam.category)) fail(`${id}: unknown category "${exam.category}" (predicted, midterm-winter-2026, course)`);
  if (exam.solutions_after !== undefined && !(/^\d{4}-\d\d-\d\d$/.test(exam.solutions_after) && T.track === 'hw')) fail(`${id}: "solutions_after" is a homework set's date, "2026-12-27"`);
  if (exam.fn_prefix !== undefined && !/^[a-z_]+_q$/.test(exam.fn_prefix)) fail(`${id}: fn_prefix looks like "mt_q"`);
  if (!Number.isInteger(exam.difficulty) || exam.difficulty < 1 || exam.difficulty > T.levels) fail(`${id}: difficulty must be 1..${T.levels} for a ${T.track}`);
  const present = fs.readdirSync(edir).filter((d) => /^q\d+$/.test(d)).length;
  const [qmin, qmax] = Array.isArray(T.questions) ? T.questions : [T.questions, T.questions];
  if (present < qmin || present > qmax) fail(`${id}: a ${T.track} has ${qmin === qmax ? qmin : qmin + '-' + qmax} questions, found ${present}`);
  const questions = [], reports = [];
  for (let n = 1; n <= present; n++) {
    const r = buildQuestion(path.join(edir, 'q' + n), n, T, exam);
    // The two Bagrut tabs keep their sources apart: a question from a real paper is never shown as practice, and back.
    const fromPaper = /bagrut/i.test(r.q.source || '');
    if (T.track === 'bagrut' && fromPaper) fail(`${id}/q${n}: a question from a Bagrut paper goes in the Bagrut papers tab (content/rNNN)`);
    if (T.track === 'bagrut-papers' && !(fromPaper && r.q.source_ref)) fail(`${id}/q${n}: the Bagrut papers tab holds only questions from real papers: "source" names the Bagrut and "source_ref" the sitting and question`);
    // Bagrut: recursion is only traced (a multiple-choice question), never written; and no question brings a class of its
    // own (the program's class Program and the given reader TestIO are the only ones).
    if (T.subject === 'bagrut' && r.q.kind !== 'choice') {
      if (r.q.no_loops) fail(`${id}/q${n}: a Bagrut question does not ask to write recursion; trace it instead (a "kind": "choice" question)`);
      const types = [...stripComments(r.q.skeleton).matchAll(/\b(?:class|struct|record|interface|enum)\s+([A-Za-z_]\w*)/g)].map((m) => m[1]).filter((t) => t !== 'Program' && t !== 'TestIO');
      if (types.length) fail(`${id}/q${n}: a Bagrut question uses no class of its own (found ${types.join(', ')})`);
    }
    questions.push(r.q); reports.push(r.report);
  }
  const total = questions.reduce((a, q) => a + q.points, 0);
  if (Math.abs(total - 100) > 0.1) fail(`${id}: points sum to ${total}, must be 100`);
  const out = { id, track: T.track, subject: T.subject, ...exam, questions };
  const outDir = path.join(P.PUBLIC, 'exams');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, id + '.json'), JSON.stringify(out));
  return reports;
}

if (require.main === module) {
  let targets = process.argv.slice(2);
  if (targets.includes('--all')) targets = fs.readdirSync(P.CONTENT).filter(d => ID_RE.test(d)).sort().map(d => path.join(P.CONTENT, d));
  if (!targets.length) { console.error('usage: node tools/build_exams.js --all | content/eXX ... | content/eXX/qN'); process.exit(2); }
  let failed = 0;
  for (const t of targets) {
    const target = path.resolve(fs.existsSync(t) ? t : path.join(P.CONTENT, t));
    try {
      if (fs.existsSync(path.join(target, 'exam.json'))) {
        const reps = buildExam(target);
        reps.forEach(r => console.log('OK  ' + (process.env.REPORT_FULL ? r : r.slice(0, 170))));   // REPORT_FULL=1: every mutant
        console.log(`BUILT ${path.basename(target)} -> public/exams/${path.basename(target)}.json`);
      } else {
        const qnum = Number(path.basename(target).replace('q', ''));
        console.log('OK  ' + buildQuestion(target, qnum).report);
      }
    } catch (e) {
      if (!e.isBuild) throw e;
      console.error('FAIL ' + e.message); failed++;
    }
  }
  if (failed) { console.error(failed + ' target(s) failed'); process.exit(1); }
}
module.exports = { buildQuestion, buildExam, TRACKS, ID_RE };
