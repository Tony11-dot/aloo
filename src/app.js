/* aloo · الوو — get better at computer science: problems, practice exams, a C compiler and physics on the side. Everything runs in the browser. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- config
  var DEV = { name: 'Tony', github: 'https://github.com/Tony11-dot' };
  // Firebase web config for the optional accounts (src/firebase-web.json, put in by tools/build_site.js). These are public
  // identifiers, not secrets: access is decided by firestore.rules and the sign-in providers' authorised domains.
  var FIREBASE = __FIREBASE__;
  // The build stamps the C toolchain's build hash here (?v=…) so a new deploy fetches the matching
  // cc.wasm/toolchain.json instead of a stale copy from the 10-minute Pages cache. '' in dev.
  var CC_V = '__CC_V__'; if (CC_V.charAt(0) !== '?') CC_V = '';
  var TOOLCHAIN_URL = new URL('toolchain.json' + CC_V, location.href).href;
  var CC_URL = new URL('cc.wasm' + CC_V, location.href).href;
  // The C# compiler (Bagrut track): a module worker next to the page, built by tools/build_csharp.js; the build fills in its name.
  var CS_WORKER_URL = new URL('__CS_WORKER__', location.href).href;
  var TEST_TL_MS = 1000;      // per hidden test
  var RUN_TL_MS = 3000;       // single Run with custom input
  var Q_BUDGET_MS = 25000;    // total time per question when grading
  var MAX_SRC = 256 * 1024;   // the compiler is not asked to build anything bigger (a pasted binary or log)
  var IDK = 'I_dont_know';
  // Three tracks (docs/TRACKS.md), told apart by the exam id's first letter: e = midterm, f = final, i = interview.
  var TRACKS = {
    midterm: { key: 'midterm', hash: 'exams', name: 'Midterms', one: 'Midterm', fn: 'midterm_quiz_q', file: 'mt_q', questions: 3,
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Midterm level', 4: 'Harder' },
      course: { he: 'תרגול לבוחן אמצע · 234114/234117', en: 'Midterm practice · 234114/234117' } },
    final: { key: 'final', hash: 'finals', name: 'Finals', one: 'Final', fn: 'exam_q', file: 'exam_q', questions: 4,
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Final level', 4: 'Harder' },
      course: { he: 'תרגול למבחן מסכם · 234114/234117', en: 'Final exam practice · 234114/234117' } },
    interview: { key: 'interview', hash: 'interviews', name: 'Interviews', one: 'Interview', fn: 'interview_q', file: 'interview_q', questions: 2,
      levels: { 1: 'Easy', 2: 'Medium', 3: 'Hard' },
      course: { he: 'תרגול לראיון עבודה בתכנות', en: 'Coding interview practice' } },
    // alooCode: single problems, LeetCode style (Easy / Medium / Hard, topics, solved marks)
    code: { key: 'code', hash: 'code', name: 'alooCode', one: 'Problem', fn: null, file: 'solution', questions: 1,
      levels: { 1: 'Easy', 2: 'Medium', 3: 'Hard' },
      course: { he: 'alooCode · תרגול בעיות', en: 'alooCode · problem practice' } },
    // Course quizzes: the course's weekly multiple-choice quizzes, one per topic, in the course's own Hebrew.
    quiz: { key: 'quiz', hash: 'quizzes', name: 'Course quizzes', one: 'Course quiz', fn: null, file: '', questions: 12,
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Course level', 4: 'Harder' },
      course: { he: 'שאלוני סוף שבוע · 234114/234117', en: 'End-of-week quizzes · 234114/234117' } },
    // Homework: the course's own homework sets (HW1, HW2, ...), in the order they were given, graded like Gradescope:
    // the output must match exactly (spaces and newlines too) and main must return 0.
    hw: { key: 'hw', hash: 'homework', name: 'Homework', one: 'HW', fn: null, file: 'hw', questions: 4,
      levels: { 1: 'Course homework' },
      course: { he: 'תרגילי בית · 234114/234117', en: 'Homework · 234114/234117' } },
    // Bagrut: the Israeli CS matriculation (5 units, 899381) in C#: Node chains and queues. Two tabs, told apart by the id:
    // b = practice questions written for aloo, r = questions retold from real Bagrut papers. Methods to write are
    // iterative; recursion is only traced (multiple choice: what does the method return?). No question uses a class.
    bagrut: { key: 'bagrut', hash: 'bagrut', name: 'Practice', one: 'Bagrut practice question', fn: null, file: 'Program', questions: 3, lang: 'cs',
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Bagrut level', 4: 'Harder' },
      course: { he: 'מדעי המחשב · בגרות 5 יח״ל (899381) · C# · תרגול', en: 'Computer Science Bagrut · 5 units (899381) · C# · Practice' } },
    'bagrut-papers': { key: 'bagrut-papers', hash: 'bagrut-papers', name: 'Bagrut papers', one: 'Bagrut paper question', fn: null, file: 'Program', questions: 3, lang: 'cs',
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Bagrut level', 4: 'Harder' },
      course: { he: 'מדעי המחשב · בגרות 5 יח״ל (899381) · C# · משאלוני בגרות', en: 'Computer Science Bagrut · 5 units (899381) · C# · From past papers' } },
    'physics-midterm': { key: 'physics-midterm', hash: 'physics-midterms', name: 'Midterms', one: 'Physics midterm', fn: null, file: '', questions: 12,
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Midterm level', 4: 'Harder' },
      course: { he: 'פיזיקה 1מ׳ · 114071 · בוחן אמצע לתרגול', en: 'Physics 1M · 114071 · Midterm practice' } },
    'physics-final': { key: 'physics-final', hash: 'physics', name: 'Finals', one: 'Physics final', fn: null, file: '', questions: 20,
      levels: { 1: 'Warm-up', 2: 'Easier', 3: 'Final level', 4: 'Harder' },
      course: { he: 'פיזיקה 1מ׳ · 114071 · מבחן מסכם', en: 'Physics 1M · 114071 · Final' } }
  };
  // The two subjects on the shelf, each with its own tracks.
  var SUBJECTS = {
    cs: { key: 'cs', name: 'Intro to CS (C)', tracks: ['midterm', 'final', 'interview', 'code', 'quiz', 'hw'] },
    bagrut: { key: 'bagrut', name: 'Bagrut CS (C#)', tracks: ['bagrut', 'bagrut-papers'] },
    physics: { key: 'physics', name: 'Physics 1M', tracks: ['physics-midterm', 'physics-final'] }
  };
  function isBagrut(trackKey) { return trackKey === 'bagrut' || trackKey === 'bagrut-papers'; }
  function subjectOf(trackKey) { return /^physics/.test(trackKey) ? SUBJECTS.physics : isBagrut(trackKey) ? SUBJECTS.bagrut : SUBJECTS.cs; }
  var TRACK_KEYS = ['midterm', 'final', 'interview', 'code', 'quiz', 'hw', 'bagrut', 'bagrut-papers', 'physics-midterm', 'physics-final'];
  var EXAM_RE = '(?:[efhiqyz]\\d\\d|[pbr]\\d{3})';
  function trackOf(id) {
    var c = id && id[0];
    return c === 'f' ? TRACKS.final : c === 'i' ? TRACKS.interview : c === 'p' ? TRACKS.code : c === 'q' ? TRACKS.quiz : c === 'h' ? TRACKS.hw : c === 'b' ? TRACKS.bagrut : c === 'r' ? TRACKS['bagrut-papers'] : c === 'y' ? TRACKS['physics-final'] : c === 'z' ? TRACKS['physics-midterm'] : TRACKS.midterm;
  }
  function levelName(id, d) { return trackOf(id).levels[d] || ''; }
  function levelCount(id) { return Object.keys(trackOf(id).levels).length; }
  function srcName(id, n) { var t = trackOf(id); return t.key === 'code' ? 'solution.' + LANG_META[codeLangOf(id)].ext : t.key === 'hw' ? 'hw' + (+id.slice(1)) + '_q' + n + '.c' : isBagrut(t.key) ? 'Program.cs' : t.file + n + '.c'; }
  // alooCode and Bagrut questions are solved in the page: the editor has a Submit button (exams take an uploaded file).
  function editorTrack(id) { var k = trackOf(id).key; return k === 'code' || k === 'hw' || isBagrut(k); }
  function isCs(q) { return !!q && q.lang === 'cs'; }
  // alooCode problems are I/O based (read stdin, print stdout), so they can be solved in any language whose runtime
  // runs in the browser: grading compares stdout exactly as it does for C. Only the 'code' track offers a choice, and
  // the default is C, so every other track and every pre-existing user is unaffected. The runtime is a sandboxed
  // worker, so no server and no ongoing cost. (Python, via self-hosted Pyodide, slots in here next.)
  var LANG_META = {
    c:  { name: 'C',          ext: 'c',  cm: 'text/x-csrc' },
    js: { name: 'JavaScript', ext: 'js', cm: 'text/javascript' },
    py: { name: 'Python',     ext: 'py', cm: 'text/x-python' }
  };
  var CODE_LANGS = ['c', 'js', 'py'];
  function offersLangs(id) { return trackOf(id).key === 'code'; }
  function codeLangOf(id) { var l = offersLangs(id) ? store.get('lang.' + id, 'c') : 'c'; return LANG_META[l] ? l : 'c'; }
  function setCodeLang(id, l) { store.set('lang.' + id, LANG_META[l] ? l : 'c'); }
  function isChoice(q) { return q && q.kind === 'choice'; }
  // Formulas are MathML made by the build; the text carries \u0001N\u0001 where formula N goes.
  function mathIn(html, q) { return String(html).replace(/\u0001(\d+)\u0001/g, function (m, i) { return (q.math && q.math[+i]) || ''; }); }
  // Up to ten options: the 2005 and 2006 physics papers print nine or ten.
  var OPT_HE = 'אבגדהוזחטי', OPT_EN = 'abcdefghij';
  function optLabel(i, lang) { return lang === 'he' ? OPT_HE[i] : OPT_EN[i]; }
  // A part's right answer is an index, or a list of indices when the official key accepted several options.
  function isRight(p, v) { return v !== null && v !== undefined && (Array.isArray(p.answer) ? p.answer.indexOf(v) >= 0 : v === p.answer); }
  function examLabel(id) { return trackOf(id).one + ' ' + examNum(id); }
  // Special shelves inside a track (exam.json "category"): a badge on the card, a filter button and a note in the lobby.
  var CATEGORIES = {
    'predicted': { name: 'Predicted', note: '<b>Predicted exam.</b> Built on the surviving skeletons of a midterm whose questions we did not have. These are informed guesses, not the real questions.' },
    'course': { name: 'From the course', note: '<b>From the course.</b> An exercise from the weekly sheets of Intro to CS 234114/7, in aloo’s format and graded on hidden tests written for aloo. Its week is under the title.' },
    'midterm-winter-2026': { name: 'Midterm Winter 2026', note: '<b>The real midterm, winter 2026/27.</b> The three questions of the Technion midterm, with their examples and skeletons, retold in aloo’s words and graded on hidden tests written for aloo.' }
  };
  // Where a question comes from: a plain name ("Technion", "Claude", "LeetCode") and an optional reference.
  function sourceText(q) { return q.source ? q.source + (q.source_ref ? ' · ' + q.source_ref : '') : ''; }
  // The answer table of the finals' complexity question, as printed on the real papers (letters a-z).
  var BIG_O = ['1', 'log log n', 'log n', 'log<sup>2</sup> n', '√n', '√n · log n', 'n', 'n log n', 'n log<sup>2</sup> n', 'n<sup>3/2</sup>', 'n<sup>2</sup>',
    'n<sup>2</sup> log log n', 'n<sup>2</sup> log n', 'n<sup>3</sup> log n', 'n<sup>3</sup>', 'n<sup>4</sup>', '2<sup>√n</sup>', '2<sup>n/3</sup>', '2<sup>n/2</sup>',
    '3<sup>n/3</sup>', '3<sup>n/2</sup>', '2<sup>n</sup>', 'n · 2<sup>n</sup>', '3<sup>n</sup>', 'n<sup>2</sup> · 3<sup>n</sup>', 'n<sup>3</sup> · 3<sup>n</sup>'];

  // ---------------------------------------------------------------- utils
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtClock(ms) {
    var neg = ms < 0; ms = Math.abs(ms);
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    return (neg ? '+' : '') + h + ':' + pad2(m) + ':' + pad2(s % 60);
  }
  function fmtMin(min) { return Math.floor(min / 60) + ':' + pad2(Math.round(min % 60)); }
  function fmtDate(t) { var d = new Date(t); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function round1(x) { return Math.round(x * 10) / 10; }
  function normOut(s) { return String(s).replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/[ \t]+$/, ''); }).join('\n').replace(/\n+$/, ''); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function trunc(s, n) { s = String(s); return s.length > n ? s.slice(0, n) + '\n… (' + (s.length - n) + ' more characters)' : s; }

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('aloo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('aloo.' + k, JSON.stringify(v)); return true; } catch (e) { warnStorage(); return false; } },
    del: function (k) { try { localStorage.removeItem('aloo.' + k); } catch (e) { /* ignore */ } },
    keys: function () { try { return Object.keys(localStorage).filter(function (k) { return k.indexOf('aloo.') === 0; }); } catch (e) { return []; } },
    clear: function () { this.keys().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }); }
  };
  var prefs = store.get('prefs', { lang: 'he' });
  function savePrefs() { store.set('prefs', prefs); }

  // Storage can be full or blocked (private mode, quota). Say so instead of silently losing work.
  var storageWarnedAt = 0;
  function warnStorage() {
    if (Date.now() - storageWarnedAt < 30000) return;
    storageWarnedAt = Date.now();
    toast('This browser refused to save (storage is full or blocked). Your submissions are not being kept here; your files are still on your computer, so you can upload them again.');
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('.toast');
    if (t) t.remove();
    t = el('<div class="toast" role="status"></div>');
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 2600);
  }
  function copyText(text, label) {
    try {
      navigator.clipboard.writeText(text).then(function () { toast((label || 'Copied') + ' to clipboard'); }, function () { fallbackCopy(text); });
    } catch (e) { fallbackCopy(text); }
  }
  function fallbackCopy(text) {
    var ta = el('<textarea class="sr"></textarea>');
    ta.value = text; document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    toast(ok ? 'Copied to clipboard' : 'Copy is blocked here. Select the code and copy it by hand.');
  }

  // Drafts are for code a student could plausibly write; a pasted 5 MB blob is not stored (it would fill the quota).
  function draftKey(id, n) { return 'draft.' + id + '.q' + n; }
  function saveDraft(key, text) { if (text.length <= MAX_SRC) store.set(key, text); }

  // ---------------------------------------------------------------- downloads (exam folders as .zip)
  // In the claude.ai viewer, files go through the `downloads` capability (which allows .zip, not .c);
  // on any other host a plain <a download> works. Download buttons stay hidden until we know which.
  var DL = { mode: 'pending', api: null };
  function initDownloads() {
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('downloads').then(function (d) { DL.api = d; DL.mode = d ? 'claude' : 'none'; refreshDl(); }, function () { DL.mode = 'none'; refreshDl(); });
    } else { DL.mode = 'anchor'; }
    refreshDl();
  }
  function refreshDl() { $$('[data-dl]').forEach(function (b) { b.hidden = !(DL.mode === 'claude' || DL.mode === 'anchor'); }); }
  function saveBlob(filename, blob) {
    if (DL.mode === 'claude' && DL.api) {
      DL.api.save({ filename: filename, data: blob }).then(function (r) {
        toast(r && r.status === 'delivered' ? 'Sent ' + filename : 'Saved ' + filename);
      }, function (e) {
        var c = e && e.code;
        toast(c === 'declined' ? 'Download cancelled' : c === 'rate_limited' ? 'A save prompt is already open. Try again in a moment.' :
          c === 'host_unavailable' ? 'This app cannot save files. Open aloo in a browser to download.' : 'Downloads are not available here. Use the copy buttons instead.');
      });
      return;
    }
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('Downloading ' + filename);
  }
  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  // Minimal ZIP writer (stored, no compression): [{name, text | bytes}] -> Blob
  function makeZip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0, d = new Date();
    var dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = f.bytes || enc.encode(f.text), crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (a, p) { return a + p.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }
  // run_tests.py in the starter folder: compiles each file and runs student_tests.json, like the tests on exam day.
  var RUN_TESTS_PY = [
    "#!/usr/bin/env python3",
    "\"\"\"Run this exam's student tests on your computer, like the tests you get on exam day.",
    "",
    "    python3 run_tests.py        every question",
    "    python3 run_tests.py 2      question 2 only",
    "",
    "The tests are in student_tests.json (the question's examples and a few more). The hidden tests run when you",
    "submit on aloo, so passing these is a good sign, not a guarantee: write your own tests too.",
    "\"\"\"",
    "import json",
    "import os",
    "import shutil",
    "import subprocess",
    "import sys",
    "import tempfile",
    "",
    "HERE = os.path.dirname(os.path.abspath(__file__))",
    "STEM = '%STEM%'",
    "",
    "",
    "def norm(text):",
    "    return '\\n'.join(line.rstrip() for line in text.replace('\\r', '').split('\\n')).rstrip('\\n')",
    "",
    "",
    "def main():",
    "    only = sys.argv[1] if len(sys.argv) > 1 else None",
    "    cc = shutil.which('gcc') or shutil.which('clang') or shutil.which('cc')",
    "    if not cc:",
    "        sys.exit('No C compiler found. On a Mac run: xcode-select --install')",
    "    with open(os.path.join(HERE, 'student_tests.json'), encoding='utf-8') as f:",
    "        tests = json.load(f)['tests']",
    "    by_q = {}",
    "    for t in tests:",
    "        q = t['name'].split('_')[0][1:]",
    "        if only is None or q == only:",
    "            by_q.setdefault(q, []).append(t)",
    "    if not by_q:",
    "        sys.exit('No student tests for that question.')",
    "    total = passed = 0",
    "    tmp = tempfile.mkdtemp()",
    "    try:",
    "        for q in sorted(by_q, key=int):",
    "            src = os.path.join(HERE, STEM + q + '.c')",
    "            exe = os.path.join(tmp, 'q' + q + ('.exe' if os.name == 'nt' else ''))",
    "            print('Q' + q + ': ' + os.path.basename(src))",
    "            total += len(by_q[q])",
    "            build = subprocess.run([cc, '-std=c99', '-Wall', src, '-o', exe], capture_output=True, text=True)",
    "            if build.returncode != 0:",
    "                print('  compilation failed:\\n' + build.stderr)",
    "                continue",
    "            for t in by_q[q]:",
    "                try:",
    "                    run = subprocess.run([exe], input=t['input'], capture_output=True, text=True, timeout=5)",
    "                except subprocess.TimeoutExpired:",
    "                    print('  ' + t['name'] + ': FAIL (no answer within 5 seconds)')",
    "                    continue",
    "                if norm(run.stdout) == norm(t['output']):",
    "                    passed += 1",
    "                    print('  ' + t['name'] + ': PASS')",
    "                else:",
    "                    print('  ' + t['name'] + ': FAIL')",
    "                    print('    input:    ' + t['input'].replace('\\n', ' '))",
    "                    print('    expected: ' + norm(t['output']))",
    "                    print('    got:      ' + (norm(run.stdout) or '(nothing)'))",
    "    finally:",
    "        shutil.rmtree(tmp, ignore_errors=True)",
    "    print('\\n%d / %d student tests passed. The hidden tests run when you submit on aloo.' % (passed, total))",
    "",
    "",
    "main()"
  ].join('\n') + '\n';
  // A few named tests per question, in the real exam's student_tests.json format: the examples and two of the tests.
  function studentTests(ex) {
    var out = [];
    ex.questions.forEach(function (q) {
      if (isChoice(q)) return;
      var picks = q.examples.map(function (e) { return { i: e.input, o: e.output }; });
      [0.5, 0.8].forEach(function (f) {
        for (var k = Math.floor(q.tests.length * f); k < q.tests.length; k++) {
          var t = q.tests[k];
          if (t.i.length <= 300 && !picks.some(function (p) { return p.i === t.i; })) { picks.push({ i: t.i, o: t.o }); break; }
        }
      });
      picks.forEach(function (p, i) { out.push({ name: 'q' + q.n + '_test' + (i + 1), input: p.i, output: p.o }); });
    });
    return out;
  }
  // The starter folder of an exam: the C skeletons, the example tests as plain files, and a README, plus student_tests.json and run_tests.py.
  function examFolder(ex) {
    var dir = 'aloo_' + ex.id + '/', files = [];
    ex.questions.forEach(function (q) { if (!isChoice(q)) files.push({ name: dir + srcName(ex.id, q.n), text: q.skeleton }); });
    ex.questions.forEach(function (q) {
      q.examples.forEach(function (e, i) {
        files.push({ name: dir + 'tests/q' + q.n + '_example' + (i + 1) + '_in.txt', text: e.input + '\n' });
        files.push({ name: dir + 'tests/q' + q.n + '_example' + (i + 1) + '_out.txt', text: e.output });
      });
    });
    var stem = trackOf(ex.id).file, st = studentTests(ex);
    if (st.length) {
      files.push({ name: dir + 'student_tests.json', text: JSON.stringify({ tests: st }, null, 2) + '\n' });
      files.push({ name: dir + 'run_tests.py', text: RUN_TESTS_PY.replace('%STEM%', stem) });
    }
    files.push({ name: dir + 'README.txt', text: 'aloo · ' + examLabel(ex.id) + ' · ' + ex.title_en + '\n\n' +
      'Time: ' + fmtMin(ex.duration_min) + ' h. The questions are in exam_he.pdf and exam_en.pdf.\n' +
      'Implement ' + (ex.fn_prefix || trackOf(ex.id).fn) + 'N in each ' + stem + 'N.c in your own IDE (CLion, VS Code, ...). Do not change main.\n' +
      'Only printf/scanf (and the given malloc/free) are allowed. No global or static variables.\n' +
      'If you do not know a question, uncomment printIDontKnow() at the top of main for 20% of its points.\n\n' +
      (st.length ? 'Run the student tests (the examples and a few more, like on exam day):\n  python3 run_tests.py        every question\n  python3 run_tests.py 2      question 2 only\n\n' : '') +
      'Compile and run one example by hand:\n  gcc -std=c99 -Wall ' + stem + '2.c -o q2\n  ./q2 < tests/q2_example1_in.txt\n\n' +
      'Submit on aloo: open the exam, choose the question, and upload its ' + stem + 'N.c file.\n' });
    return files;
  }

  // ---------------------------------------------------------------- logo
  var LOGO = '<svg class="logo" viewBox="0 0 80 64" aria-hidden="true">' +
    '<g class="handset"><path d="M37.86 19.4 A16 16 0 1 0 37.86 44.6" fill="none" stroke-width="9" stroke-linecap="round" style="stroke:var(--ink)"/></g>' +
    '<path class="ring r1" d="M49.43 25.31 A10 10 0 0 1 49.43 38.69"/>' +
    '<path class="ring r2" d="M54.26 20.96 A16.5 16.5 0 0 1 54.26 43.04"/></svg>';
  function ringLogo() {
    var l = $('.site-head .logo');
    if (!l) return;
    l.classList.remove('ringing'); void l.getBoundingClientRect(); l.classList.add('ringing');
  }
  // Fade out the launch splash once the first view is painted, then hand off to the header logo's
  // ring. Holds long enough for the C to draw in and the rings to pulse; reduced-motion dismisses
  // almost at once. The splash also has a CSS failsafe that hides it after 6s if this never runs.
  function dismissSplash() {
    var s = document.getElementById('splash');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hold = reduce ? 200 : 820;
    setTimeout(function () {
      if (s) { s.classList.add('done'); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650); }
      setTimeout(ringLogo, reduce ? 60 : 260);
    }, hold);
  }

  // ---------------------------------------------------------------- grader (web worker)
  var WORKER_URL = null;
  function workerUrl() {
    if (!WORKER_URL) {
      var src = $('#wasi-src').textContent + '\n' + $('#cdbg-src').textContent + '\n' + $('#worker-src').textContent;
      WORKER_URL = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    }
    return WORKER_URL;
  }
  // opts.module: a module worker at opts.url (the C# compiler); otherwise the C worker from the page's own source.
  function Grader(opts) { this.opts = opts || {}; this.worker = null; this.seq = 0; this.pending = new Map(); this.warm = false; }
  Grader.prototype.spawn = function () {
    if (this.worker) return;
    var self = this;
    try { this.worker = this.opts.module ? new Worker(this.opts.url, { type: 'module' }) : new Worker(workerUrl()); } catch (e) { throw new Error('This browser cannot start the background worker aloo compiles in. Use a current Chrome, Edge, Firefox or Safari.'); }
    this.worker.onmessage = function (e) { var p = self.pending.get(e.data.id); if (p) p(e.data); };
    this.worker.onerror = function (e) {
      var msg = (e && e.message) || 'worker error';
      self.pending.forEach(function (p, id) { p({ id: id, type: 'error', error: msg }); });
      // Drop the broken worker so the next compile spawns a fresh one instead of hanging on a dead one.
      self.warm = false; self.kill();
    };
  };
  Grader.prototype.kill = function () { if (this.worker) { this.worker.terminate(); this.worker = null; } };
  Grader.prototype.compile = function (src, name) {
    if (src.length > MAX_SRC) return Promise.reject(new Error('This file is ' + Math.round(src.length / 1024) + ' KB. aloo compiles programs up to ' + MAX_SRC / 1024 + ' KB: did you paste something that is not C code?'));
    var self = this, id = ++this.seq, wait = this.opts.compileMs || 30000;
    return new Promise(function (resolve, reject) {
      self.spawn();
      var timer = setTimeout(function () {
        self.pending.delete(id); self.kill();
        reject(new Error('The compiler did not answer within ' + wait / 1000 + ' seconds. Check your connection and try again.'));
      }, wait);
      self.pending.set(id, function (m) {
        if (m.type !== 'compiled' && m.type !== 'error') return;
        clearTimeout(timer); self.pending.delete(id);
        if (m.type === 'error') reject(new Error(m.error)); else { self.warm = true; resolve(m); }
      });
      self.worker.postMessage({ cmd: 'compile', id: id, tc: TOOLCHAIN_URL, cc: CC_URL, src: src, name: name || 'main.c' });
    });
  };
  Grader.prototype.run = function (wasm, inputs, opts) {
    opts = opts || {};
    var self = this, results = new Array(inputs.length), tl = opts.tl || TEST_TL_MS, t0 = Date.now();
    function batch(from) {
      if (from >= inputs.length) return Promise.resolve(results);
      if (opts.budget && Date.now() - t0 > opts.budget) {
        // time budget for this question is spent (repeated infinite loops): the rest count as timeouts
        for (var k = from; k < inputs.length; k++) { results[k] = { kind: 'tle', out: '', skipped: true }; if (opts.onResult) opts.onResult(k, results[k]); }
        return Promise.resolve(results);
      }
      self.spawn();
      var id = ++self.seq, timer = null, cur = from;
      return new Promise(function (resolve) {
        function arm() {
          clearTimeout(timer);
          timer = setTimeout(function () {
            self.pending.delete(id); self.kill();
            results[cur] = { kind: 'tle', out: '', ms: tl };
            if (opts.onResult) opts.onResult(cur, results[cur]);
            resolve(cur + 1);
          }, tl);
        }
        self.pending.set(id, function (m) {
          if (m.type === 'start') { cur = from + m.k; arm(); }
          else if (m.type === 'result') { clearTimeout(timer); results[from + m.k] = m; if (opts.onResult) opts.onResult(from + m.k, m); }
          else if (m.type === 'done') { clearTimeout(timer); self.pending.delete(id); resolve(inputs.length); }
          // the C# runtime stopped on test m.k (a stack overflow ends .NET): a fresh worker takes the next test
          else if (m.type === 'restart') { clearTimeout(timer); self.pending.delete(id); self.kill(); resolve(from + m.k + 1); }
          else if (m.type === 'error') {
            clearTimeout(timer); self.pending.delete(id);
            for (var k = cur; k < inputs.length; k++) if (!results[k]) results[k] = { kind: 'trap', trap: m.error, out: '' };
            resolve(inputs.length);
          }
        });
        var copy = wasm.slice(0);
        self.worker.postMessage({ cmd: 'run', id: id, wasm: copy, inputs: inputs.slice(from), outLimit: 65536 }, [copy]);
      }).then(batch);
    }
    return Promise.resolve().then(function () { return batch(0); });
  };
  // The debugger's run (src/cdbg.js in the worker): {ok, stage, stderr|error, dbg, trace, wasm}. A run that never
  // answers (a program stuck in a library call) is ended after DBG_MS.
  var DBG_MS = 60000;
  Grader.prototype.debug = function (src, name, stdin) {
    if (src.length > MAX_SRC) return Promise.reject(new Error('This file is ' + Math.round(src.length / 1024) + ' KB: the debugger follows programs up to ' + MAX_SRC / 1024 + ' KB.'));
    var self = this, id = ++this.seq;
    return new Promise(function (resolve, reject) {
      self.spawn();
      var timer = setTimeout(function () {
        self.pending.delete(id); self.kill();
        reject(new Error('The debugger did not finish within ' + DBG_MS / 1000 + ' seconds. Try a smaller input.'));
      }, DBG_MS);
      self.pending.set(id, function (m) {
        if (m.type !== 'debugged' && m.type !== 'error') return;
        clearTimeout(timer); self.pending.delete(id);
        if (m.type === 'error') reject(new Error(m.error)); else { self.warm = true; resolve(m); }
      });
      self.worker.postMessage({ cmd: 'debug', id: id, tc: TOOLCHAIN_URL, cc: CC_URL, src: src, name: name || 'main.c', stdin: stdin || '', maxSteps: DBG_STEPS });
    });
  };
  var grader = new Grader();
  var csGrader = new Grader({ module: true, url: CS_WORKER_URL, compileMs: 120000 });
  function graderFor(q) { return isCs(q) ? csGrader : grader; }
  // The C# compiler is about 7 MB: it starts loading when a Bagrut question opens, so the first Submit is quick.
  function warmCs() { if (!csGrader.warm && !csGrader.worker) csGrader.compile('public class Program { public static void Main() { } }', 'Program.cs').catch(function () {}); }

  // ---------------------------------------------------------------- JavaScript runner (sandboxed worker)
  // The student's code runs inside a dedicated worker built as a blob, exactly like the C compiler worker, so it is
  // governed by the same hash-CSP (worker-src blob: 'self') with no 'unsafe-eval': the code is the worker's own
  // top-level script, never eval'd. Each run reads the test's stdin and returns stdout; the result shape matches the C
  // path ({ kind, out, exit, ms }) so verdictOf, the progress bar and the report all work unchanged. The harness turns
  // off fetch / XHR / WebSocket / importScripts / EventSource so pasted code cannot reach the network, and the main
  // thread terminates a worker that runs past the time limit (an infinite loop) just as it does for C.
  var JS_HARNESS_HEAD =
    '"use strict";\n' +
    '(function(){var k=function(){throw new Error("network is disabled in the sandbox");};' +
    'try{self.fetch=k;}catch(e){}try{self.XMLHttpRequest=k;}catch(e){}try{self.WebSocket=k;}catch(e){}' +
    'try{self.importScripts=k;}catch(e){}try{self.EventSource=k;}catch(e){}})();\n' +
    'self.onmessage=function(ev){var d=ev.data||{};\n' +
    ' if(d.cmd==="ready"){postMessage({type:"ready"});return;}\n' +
    ' if(d.cmd!=="run")return;\n' +
    ' var inputs=d.inputs||[], lim=d.outLimit||65536;\n' +
    ' for(var i=0;i<inputs.length;i++){\n' +
    '  postMessage({type:"start",k:i});\n' +
    '  var t0=Date.now(), out="", kind="ok", trap="";\n' +
    '  try{ out=__run(String(inputs[i]==null?"":inputs[i])); }\n' +
    '  catch(err){ kind="trap"; trap=String(err&&err.message!=null?err.message:err); }\n' +
    '  if(out.length>lim){ out=out.slice(0,lim); if(kind==="ok")kind="ole"; }\n' +
    '  postMessage({type:"result",k:i,out:out,kind:kind,trap:trap,exit:0,ms:Date.now()-t0});\n' +
    ' }\n' +
    ' postMessage({type:"done"});\n' +
    '};\n' +
    'function __run(__stdin){\n' +
    ' var __s=String(__stdin).replace(/\\r/g,"");\n' +
    ' var __lines=__s.length?__s.split("\\n"):[];\n var __li=0;\n' +
    ' var __toks=__s.length?__s.split(/\\s+/).filter(function(x){return x.length;}):[];\n var __ti=0;\n' +
    ' function readLine(){return __li<__lines.length?__lines[__li++]:"";}\n' +
    ' function readline(){return readLine();}\n function input(){return readLine();}\n' +
    ' function nextToken(){return __ti<__toks.length?__toks[__ti++]:"";}\n function token(){return nextToken();}\n' +
    ' function nextInt(){return parseInt(nextToken(),10);}\n function nextNum(){return parseFloat(nextToken());}\n' +
    ' function readInts(){var l=readLine().trim();return l.length?l.split(/\\s+/).map(function(x){return parseInt(x,10);}):[];}\n' +
    ' function readNums(){var l=readLine().trim();return l.length?l.split(/\\s+/).map(parseFloat):[];}\n' +
    ' function readAll(){return __s;}\n' +
    ' var __out=[];\n' +
    ' function print(){__out.push(Array.prototype.join.call(arguments," "));}\n' +
    ' function println(){print.apply(null,arguments);}\n' +
    ' var console={log:function(){__out.push(Array.prototype.map.call(arguments,function(x){return typeof x==="string"?x:String(x);}).join(" "));},error:function(){},warn:function(){},info:function(){},debug:function(){}};\n';
  var JS_HARNESS_TAIL = '\n return __out.join("\\n");\n}\n';
  function jsWorkerSource(user) { return JS_HARNESS_HEAD + '(function(){\n' + String(user) + '\n})();' + JS_HARNESS_TAIL; }

  var jsGrader = {
    warm: true,
    compile: function (src) {
      if (String(src).length > MAX_SRC) return Promise.reject(new Error('This file is ' + Math.round(src.length / 1024) + ' KB. aloo runs programs up to ' + MAX_SRC / 1024 + ' KB.'));
      var url;
      try { url = URL.createObjectURL(new Blob([jsWorkerSource(src)], { type: 'text/javascript' })); }
      catch (e) { return Promise.resolve({ ok: false, stderr: 'Could not start the JavaScript sandbox: ' + e.message }); }
      return new Promise(function (resolve) {
        var w, done = false;
        try { w = new Worker(url); } catch (e) { resolve({ ok: false, stderr: 'This browser cannot start the background worker aloo runs code in. Use a current Chrome, Edge, Firefox or Safari.' }); return; }
        function fin(r) { if (done) return; done = true; clearTimeout(to); try { w.terminate(); } catch (e) {} resolve(r); }
        var to = setTimeout(function () { fin({ ok: true, wasm: url }); }, 2000);
        w.onmessage = function (ev) { if (ev.data && ev.data.type === 'ready') fin({ ok: true, wasm: url }); };
        w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); fin({ ok: false, stderr: 'SyntaxError: ' + ((e && e.message) || 'your code could not be parsed') + (e && e.lineno ? ' (around line ' + e.lineno + ')' : '') }); };
        w.postMessage({ cmd: 'ready' });
      });
    },
    // url: the blob worker that embeds the student's code. Spawns a fresh worker per batch; on a timeout it terminates
    // the worker (killing an infinite loop) and resumes from the next test, exactly like the C grader.
    run: function (url, inputs, opts) {
      opts = opts || {};
      var results = new Array(inputs.length), tl = opts.tl || TEST_TL_MS, t0 = Date.now();
      function batch(from) {
        if (from >= inputs.length) return Promise.resolve(results);
        if (opts.budget && Date.now() - t0 > opts.budget) {
          for (var k = from; k < inputs.length; k++) { results[k] = { kind: 'tle', out: '', skipped: true }; if (opts.onResult) opts.onResult(k, results[k]); }
          return Promise.resolve(results);
        }
        var w = new Worker(url), cur = from, timer = null;
        return new Promise(function (resolve) {
          function arm() {
            clearTimeout(timer);
            timer = setTimeout(function () { try { w.terminate(); } catch (e) {} results[cur] = { kind: 'tle', out: '', ms: tl }; if (opts.onResult) opts.onResult(cur, results[cur]); resolve(cur + 1); }, tl);
          }
          w.onerror = function (e) {
            if (e && e.preventDefault) e.preventDefault();
            clearTimeout(timer); try { w.terminate(); } catch (x) {}
            for (var k = cur; k < inputs.length; k++) if (!results[k]) results[k] = { kind: 'trap', trap: (e && e.message) || 'runtime error', out: '' };
            resolve(inputs.length);
          };
          w.onmessage = function (ev) {
            var m = ev.data;
            if (m.type === 'start') { cur = from + m.k; arm(); }
            else if (m.type === 'result') { clearTimeout(timer); results[from + m.k] = m; if (opts.onResult) opts.onResult(from + m.k, m); }
            else if (m.type === 'done') { clearTimeout(timer); try { w.terminate(); } catch (x) {} resolve(inputs.length); }
          };
          w.postMessage({ cmd: 'run', inputs: inputs.slice(from), outLimit: 65536 });
        }).then(batch);
      }
      return Promise.resolve().then(function () { return batch(0); });
    }
  };
  // A JS submission that is still the starter, or empty, scores 0 — the same spirit as the C# "you wrote nothing" guard.
  var JS_EMPTY_WARN = 'Your code is still the starter as it was given: write your solution, then Submit.';
  function jsRulesCheck(src, qq) { var s = String(src || '').replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim(); var base = jsStarter(qq).replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim(); return (!s || s === base) ? [JS_EMPTY_WARN] : []; }
  // The JavaScript starter: the same I/O contract as the C skeleton (read stdin, print stdout), with the problem's
  // first example shown so the input format is concrete. Reader + print helpers are provided by the sandbox harness.
  function jsStarter(qq) {
    var ex0 = (qq && qq.examples && qq.examples[0]) || null;
    var lines = [
      '// Solve this problem in JavaScript.',
      '// Read the input from stdin and print your answer to stdout — the hidden tests compare your output.',
      '//',
      '// Reading helpers:  readLine()  nextToken()  nextInt()  nextNum()  readInts()  readNums()  readAll()',
      '// Printing helpers: print(x)    console.log(x)   (each call starts a new line)'
    ];
    if (ex0) {
      lines.push('//');
      lines.push('// Example input:  ' + JSON.stringify(ex0.input));
      lines.push('// Example output: ' + JSON.stringify(ex0.output));
    }
    lines.push('');
    lines.push('var line = readLine();');
    lines.push('// ... compute the answer ...');
    lines.push('print(line);');
    lines.push('');
    return lines.join('\n');
  }

  // ---------------------------------------------------------------- Python runner (sandboxed Pyodide worker)
  // Python runs via Pyodide (CPython compiled to WebAssembly), self-hosted under vendor/pyodide/, so there is no
  // server and no ongoing cost — the ~13 MB runtime (≈6 MB over the wire, gzipped) downloads once, on demand, only
  // when a student first picks Python. It compiles under the page's existing hash-CSP (script-src 'self'
  // 'wasm-unsafe-eval', connect-src 'self', worker-src blob: 'self'): no 'unsafe-eval' is needed, so the hardening is
  // unchanged. Each test runs the student's code with its own fresh stdin/stdout (so tests don't leak into each other)
  // and the result shape matches the C and JavaScript paths. A worker that overruns the time limit is terminated by
  // the main thread, exactly as for C and JavaScript.
  var PY_VER = '0.27.7';
  var PY_JS_URL = new URL('vendor/pyodide/' + PY_VER + '/pyodide.js', location.href).href;
  var PY_INDEX_URL = new URL('vendor/pyodide/' + PY_VER + '/', location.href).href;
  var PY_RUNNER = [
    'import sys, io',
    'def __aloo_run():',
    '    _in = io.StringIO(__INPUT__)',
    '    _out = io.StringIO()',
    '    _so, _si = sys.stdout, sys.stdin',
    '    sys.stdout, sys.stdin = _out, _in',
    '    _err = None',
    '    try:',
    '        exec(compile(__USER__, "<solution>", "exec"), {"__name__": "__main__"})',
    '    except SystemExit:',
    '        pass',
    '    except BaseException as e:',
    '        import traceback',
    '        _err = "".join(traceback.format_exception_only(type(e), e)).strip()',
    '    finally:',
    '        sys.stdout, sys.stdin = _so, _si',
    '    return (_out.getvalue(), _err)',
    '__aloo_run()'
  ].join('\n');
  var PY_WORKER_SRC =
    'var PY=null;\n' +
    'try{ importScripts(' + JSON.stringify(PY_JS_URL) + '); }catch(e){ postMessage({type:"error", error:"Could not load the Python runtime: "+(e&&e.message||e)}); }\n' +
    'var __RUN__=' + JSON.stringify(PY_RUNNER) + ';\n' +
    'var __INDEX__=' + JSON.stringify(PY_INDEX_URL) + ';\n' +
    'async function ensure(){ if(PY) return PY; PY = await loadPyodide({ indexURL: __INDEX__ }); return PY; }\n' +
    'self.onmessage = async function(ev){ var d=ev.data||{};\n' +
    '  try{\n' +
    '    if(d.cmd==="ready"){ await ensure(); postMessage({type:"ready"}); return; }\n' +
    '    if(d.cmd==="compile"){ await ensure(); PY.globals.set("__USER__", d.src||"");\n' +
    '      try{ PY.runPython("compile(__USER__, \'<solution>\', \'exec\')"); postMessage({type:"compiled", ok:true}); }\n' +
    '      catch(e){ postMessage({type:"compiled", ok:false, stderr:String(e&&e.message||e)}); } return; }\n' +
    '    if(d.cmd==="run"){ await ensure(); if(d.src!=null) PY.globals.set("__USER__", d.src);\n' +
    '      var inputs=d.inputs||[];\n' +
    '      for(var i=0;i<inputs.length;i++){ postMessage({type:"start",k:i});\n' +
    '        var t0=Date.now(), out="", kind="ok", trap="";\n' +
    '        try{ PY.globals.set("__INPUT__", String(inputs[i]==null?"":inputs[i]));\n' +
    '             var r=PY.runPython(__RUN__); var a=r.toJs(); if(r&&r.destroy)r.destroy();\n' +
    '             out=(a&&a[0])||""; if(a&&a[1]){ kind="trap"; trap=String(a[1]); } }\n' +
    '        catch(e){ kind="trap"; trap=String(e&&e.message||e); }\n' +
    '        if(out.length>65536){ out=out.slice(0,65536); if(kind==="ok")kind="ole"; }\n' +
    '        postMessage({type:"result",k:i,out:out,kind:kind,trap:trap,exit:0,ms:Date.now()-t0}); }\n' +
    '      postMessage({type:"done"}); return; }\n' +
    '  }catch(e){ postMessage({type:"error", error:String(e&&e.message||e)}); }\n' +
    '};\n';
  // One persistent worker holds the loaded interpreter; submissions are serialised (the busy flag), so a single current
  // handler is enough. A timeout kills the worker and the next batch re-loads it, like the C grader's restart.
  var pyGrader = {
    warm: false, worker: null, handler: null,
    spawn: function () {
      if (this.worker) return;
      var self = this;
      this.worker = new Worker(URL.createObjectURL(new Blob([PY_WORKER_SRC], { type: 'text/javascript' })));
      this.worker.onmessage = function (e) { if (self.handler) self.handler(e.data); };
      this.worker.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); if (self.handler) self.handler({ type: 'error', error: (e && e.message) || 'Python worker error' }); };
    },
    kill: function () { if (this.worker) { try { this.worker.terminate(); } catch (e) {} this.worker = null; this.warm = false; } },
    compile: function (src) {
      if (String(src).length > MAX_SRC) return Promise.reject(new Error('This file is ' + Math.round(src.length / 1024) + ' KB. aloo runs programs up to ' + MAX_SRC / 1024 + ' KB.'));
      var self = this;
      return new Promise(function (resolve) {
        self.spawn();
        var to = setTimeout(function () { self.handler = null; self.kill(); resolve({ ok: false, stderr: 'Python did not load in time (it downloads once, the first time). Check your connection and try again.' }); }, 60000);
        self.handler = function (m) {
          if (m.type === 'compiled') { clearTimeout(to); self.handler = null; self.warm = true; resolve({ ok: m.ok, stderr: m.stderr || '', wasm: src }); }
          else if (m.type === 'error') { clearTimeout(to); self.handler = null; self.kill(); resolve({ ok: false, stderr: m.error || 'Python runtime error' }); }
        };
        self.worker.postMessage({ cmd: 'compile', src: src });
      });
    },
    run: function (src, inputs, opts) {
      opts = opts || {};
      var self = this, results = new Array(inputs.length), tl = opts.tl || TEST_TL_MS, t0 = Date.now();
      function batch(from) {
        if (from >= inputs.length) return Promise.resolve(results);
        if (opts.budget && Date.now() - t0 > opts.budget) {
          for (var k = from; k < inputs.length; k++) { results[k] = { kind: 'tle', out: '', skipped: true }; if (opts.onResult) opts.onResult(k, results[k]); }
          return Promise.resolve(results);
        }
        self.spawn();
        var cur = from, timer = null;
        return new Promise(function (resolve) {
          function arm() { clearTimeout(timer); timer = setTimeout(function () { self.handler = null; self.kill(); results[cur] = { kind: 'tle', out: '', ms: tl }; if (opts.onResult) opts.onResult(cur, results[cur]); resolve(cur + 1); }, tl); }
          self.handler = function (m) {
            if (m.type === 'start') { cur = from + m.k; arm(); }
            else if (m.type === 'result') { clearTimeout(timer); results[from + m.k] = m; if (opts.onResult) opts.onResult(from + m.k, m); }
            else if (m.type === 'done') { clearTimeout(timer); self.handler = null; resolve(inputs.length); }
            else if (m.type === 'error') { clearTimeout(timer); self.handler = null; self.kill(); for (var k = cur; k < inputs.length; k++) if (!results[k]) results[k] = { kind: 'trap', trap: m.error, out: '' }; resolve(inputs.length); }
          };
          self.worker.postMessage({ cmd: 'run', src: src, inputs: inputs.slice(from) });
        }).then(batch);
      }
      return Promise.resolve().then(function () { return batch(0); });
    }
  };
  // Pyodide is ~13 MB: start loading it when the student switches to Python, so the first Submit is quick.
  function warmPy() { if (pyGrader.warm || pyGrader.worker) return; pyGrader.spawn(); pyGrader.handler = function (m) { if (m.type === 'ready') { pyGrader.warm = true; pyGrader.handler = null; } }; try { pyGrader.worker.postMessage({ cmd: 'ready' }); } catch (e) {} }
  var PY_EMPTY_WARN = 'Your code is still the starter as it was given: write your solution, then Submit.';
  function pyRulesCheck(src, qq) { var s = String(src || '').replace(/#[^\n]*/g, '').trim(); var base = pyStarter(qq).replace(/#[^\n]*/g, '').trim(); return (!s || s === base) ? [PY_EMPTY_WARN] : []; }
  function pyStarter(qq) {
    var ex0 = (qq && qq.examples && qq.examples[0]) || null;
    var lines = [
      '# Solve this problem in Python 3.',
      '# Read the input from stdin and print your answer to stdout — the hidden tests compare your output.',
      '# Use input() to read a line, and print() to write the answer (sys.stdin / sys.stdout both work too).'
    ];
    if (ex0) {
      lines.push('#');
      lines.push('# Example input:  ' + JSON.stringify(ex0.input));
      lines.push('# Example output: ' + JSON.stringify(ex0.output));
    }
    lines.push('');
    lines.push('line = input()');
    lines.push('# ... compute the answer ...');
    lines.push('print(line)');
    lines.push('');
    return lines.join('\n');
  }
  function setCC(state, label) {
    var c = $('#cc-chip');
    if (c) { c.dataset.state = state; $('.lbl', c).textContent = label; }
  }
  function warmCompiler() {
    setCC('loading', 'Loading C compiler');
    grader.compile('int main(void){return 0;}\n', 'warm.c').then(function (r) {
      if (r.ok) setCC('ready', 'C compiler ready'); else setCC('error', 'Compiler error');
    }, function () { setCC('error', 'Compiler offline'); });
  }

  // ---------------------------------------------------------------- data
  var DATA = { index: null, exams: {} };
  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' for ' + url);
      return r.json();
    }, function () { throw new Error('the network request for ' + url + ' failed (offline, or blocked)'); });
  }
  // An exam file that is missing a piece must stop here with a clear message, not open as an empty exam.
  function validExam(ex, id) {
    // a Bagrut question has one to three parts (סעיפים); physics exams vary
    var t = trackOf(id), want = /^physics/.test(t.key) || isBagrut(t.key) || t.key === 'quiz' || t.key === 'hw' ? null : t.questions, most = isBagrut(t.key) ? t.questions : 20;
    var ok = ex && ex.id === id && Array.isArray(ex.questions) && (want ? ex.questions.length === want : ex.questions.length >= 1 && ex.questions.length <= most) && ex.questions.every(function (q) {
      if (isChoice(q)) return q.statement_en && q.statement_he && Array.isArray(q.parts) && q.parts.length;
      return q && q.skeleton && (q.solution || ex.solutions_after) && q.statement_en && q.statement_he && Array.isArray(q.examples) && q.examples.length && Array.isArray(q.tests) && q.tests.length;
    });
    if (!ok) throw new Error('the file exams/' + id + '.json is incomplete');
    return ex;
  }
  function examLoadError(err, id) {
    return 'Could not load ' + examLabel(id).toLowerCase() + ': ' + err.message + '. Everything an exam needs is in that one file on this site, so check your connection and reload the page.';
  }
  function loadIndex() {
    if (!DATA.index) DATA.index = fetchJSON('exams/index.json').then(function (idx) { (idx.exams || []).forEach(function (e) { if (!KNOWN[e.id] || !KNOWN[e.id].full) KNOWN[e.id] = e; }); return idx; });
    DATA.index.catch(function () { DATA.index = null; });
    return DATA.index;
  }
  function loadExam(id) {
    if (!DATA.exams[id]) {
      DATA.exams[id] = fetchJSON('exams/' + id + '.json').then(function (ex) { validExam(ex, id); ex.full = true; KNOWN[id] = ex; return ex; });
      DATA.exams[id].catch(function () { delete DATA.exams[id]; });
    }
    return DATA.exams[id].catch(function (err) { throw new Error(examLoadError(err, id)); });
  }
  // "1 question" / "שאלה אחת", "3 questions" / "3 שאלות"
  function qCount(n, rtl) { return rtl ? (n === 1 ? 'שאלה אחת' : n + ' שאלות') : n + (n === 1 ? ' question' : ' questions'); }
  function examNum(id) { return trackOf(id).key === 'hw' ? String(+id.slice(1)) : id.replace(/^[efiqypzb]/, ''); }

  // ---------------------------------------------------------------- markdown + code
  function mdInline(t) {
    var codes = [];
    t = t.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    // **bold**, *italic*, and __underline__ (the physics papers underline key words).
    t = esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/__([^_]+)__/g, '<u>$1</u>');
    return t.replace(/\u0000(\d+)\u0000/g, function (_, n) { return '<code>' + esc(codes[+n]) + '</code>'; });
  }
  // A statement shows arrays as `{1, 4, 7}`; under that paragraph they are also drawn as boxed cells with their
  // indices, like the boxes in a printed exam. Only literals of 2-24 plain items are drawn.
  function arrayFigure(lit) {
    var items = lit.slice(1, -1).split(',').map(function (x) { return x.trim(); });
    if (items.length < 2 || items.length > 24 || items.some(function (x) { return !x || x.indexOf('..') >= 0; })) return '';
    return '<div class="arr-fig" dir="ltr" role="img" aria-label="Array: ' + esc(items.join(', ')) + '"><div class="arr-row">' + items.map(function (x, i) {
      return '<div class="arr-cell"><span class="v">' + esc(x.replace(/^'(.*)'$/, '$1')) + '</span><span class="ix">' + i + '</span></div>';
    }).join('') + '</div></div>';
  }
  function arrayFigures(text) {
    var out = '', m, n = 0, re = /`(\{[^`]*\})`/g;
    while (n < 3 && (m = re.exec(text))) { var f = arrayFigure(m[1]); if (f) { out += f; n++; } }
    return out;
  }
  function mdTable(rows) {
    var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
    var head = cells(rows[0]), body = rows.slice(1).filter(function (r) { return !/^[\s|:-]+$/.test(r); }).map(cells);
    return '<div class="table-scroll"><table class="md-table"><thead><tr>' + head.map(function (c) { return '<th>' + mdInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      body.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + mdInline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  // Splits a statement into the text before its Notes list and the list itself (the printed exam puts the examples between them).
  function splitNotes(src) {
    var m = /\n*\*\*(Notes|הערות):\*\*[ \t]*\n/.exec(src);
    return m ? { body: src.slice(0, m.index), notes: src.slice(m.index + m[0].length) } : { body: src, notes: '' };
  }
  // Bagrut statements draw chains and queues like the papers do, from one line each:
  //   @chain lst: 1 3 5          -> boxes with arrows, ending in null
  //   @queue q: 5 11 6 | head | tail   -> a row of cells with the head and the tail marked (labels optional)
  function structFigure(l) {
    var m = /^@(chain|queue)\s+([A-Za-z_]\w*)\s*:\s*([^|]*)(?:\|([^|]*)\|([^|]*))?$/.exec(l.trim());
    if (!m) return null;
    var vals = m[3].trim() ? m[3].trim().split(/\s+/) : [], name = esc(m[2]);
    if (m[1] === 'chain') {
      return '<div class="ds-fig" dir="ltr" role="img" aria-label="Chain ' + name + ': ' + esc(vals.join(', ')) + (vals.length ? ', then ' : '') + 'null"><span class="ds-name">' + name + '</span><span class="ds-arrow" aria-hidden="true">→</span>' +
        vals.map(function (v) { return '<span class="ds-node"><b>' + esc(v) + '</b><i></i></span><span class="ds-arrow" aria-hidden="true">→</span>'; }).join('') + '<span class="ds-null">null</span></div>';
    }
    var head = esc((m[4] || 'head').trim()), tail = esc((m[5] || 'tail').trim());
    return '<div class="ds-fig ds-q" dir="ltr" role="img" aria-label="Queue ' + name + ' from head to tail: ' + esc(vals.join(', ') || 'empty') + '"><span class="ds-name">' + name + '</span>' +
      '<span class="ds-row"><span class="ds-end">' + head + '</span>' + vals.map(function (v) { return '<span class="ds-cell">' + esc(v) + '</span>'; }).join('') + '<span class="ds-end">' + tail + '</span></span></div>';
  }
  function md(src) {
    var lines = String(src).replace(/\r/g, '').split('\n'), html = '', i = 0;
    while (i < lines.length) {
      var l = lines[i];
      var fig = /^@(chain|queue)\s/.test(l) ? structFigure(l) : null;
      if (fig) { html += fig; i++; continue; }
      if (/^```/.test(l)) {
        var buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        html += '<pre><code data-c="' + (/^```\s*(cs|csharp|c#)\s*$/i.test(l) ? 'cs' : 'c') + '">' + esc(buf.join('\n')) + '</code></pre>';
        continue;
      }
      if (/^\s*\|/.test(l)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
        html += mdTable(rows);
        continue;
      }
      if (/^\s*- /.test(l)) {
        var items = [];
        while (i < lines.length && /^\s*- /.test(lines[i])) items.push(lines[i++].replace(/^\s*- /, ''));
        html += '<ul>' + items.map(function (x) { return '<li>' + mdInline(x) + '</li>'; }).join('') + '</ul>' + arrayFigures(items.join('\n'));
        continue;
      }
      if (!l.trim()) { i++; continue; }
      var p = [];
      while (i < lines.length && lines[i].trim() && !/^```/.test(lines[i]) && !/^\s*- /.test(lines[i]) && !/^\s*\|/.test(lines[i]) && !/^@(chain|queue)\s/.test(lines[i])) p.push(lines[i++]);
      html += '<p>' + p.map(mdInline).join('<br>') + '</p>' + arrayFigures(p.join('\n'));
    }
    return html;
  }
  // CodeMirror (editor + C highlighting) is only needed where code is shown, so it is loaded on demand, not on the
  // home page. Pinned version + SRI. If it cannot be loaded (offline, blocked) the editor falls back to a textarea.
  // Vendored (self-hosted on the site, same origin) so the app never depends on a third-party CDN being
  // reachable. cdnjs is blocked or down on some networks, which used to break both the editor and sign-in.
  var CM_BASE = 'vendor/codemirror/5.65.16/';
  var CM_CORE = ['codemirror.min.js'];
  var CM_PARTS = [
    ['mode/clike/clike.min.js'],
    ['mode/javascript/javascript.min.js'],
    ['mode/python/python.min.js'],
    ['addon/edit/matchbrackets.min.js'],
    ['addon/edit/closebrackets.min.js'],
    ['addon/selection/active-line.min.js'],
    ['addon/comment/comment.min.js'],
    ['addon/runmode/runmode.min.js']
  ];
  var cmLoading = null;
  function loadScript(file, base) {
    return new Promise(function (resolve) {
      var tag = document.createElement('script');
      tag.src = (base || CM_BASE) + file[0];
      if (file[1]) { tag.integrity = file[1]; tag.crossOrigin = 'anonymous'; } // same-origin vendor files need no SRI
      tag.onload = tag.onerror = function () { resolve(); };
      (document.head || document.body).appendChild(tag);
    });
  }
  function ensureCM() {
    if (!cmLoading) cmLoading = loadScript(CM_CORE).then(function () { return window.CodeMirror ? Promise.all(CM_PARTS.map(function (f) { return loadScript(f); })) : null; });
    return cmLoading;
  }
  function highlightIn(root) {
    var nodes = $$('code[data-c], pre.code-static[data-c]', root);
    if (!nodes.length) return;
    ensureCM().then(function () {
      if (!window.CodeMirror || !CodeMirror.runMode) return;
      nodes.forEach(function (node) {
        if (!node.hasAttribute('data-c') || !node.isConnected) return;
        var text = node.textContent;
        node.textContent = '';
        CodeMirror.runMode(text, node.getAttribute('data-c') === 'cs' ? 'text/x-csharp' : 'text/x-csrc', node);
        node.removeAttribute('data-c');
      });
    });
  }
  function codeBlock(code, lang) { return '<pre class="code-static" data-c="' + (lang === 'cs' ? 'cs' : 'c') + '">' + esc(code) + '</pre>'; }

  // ---------------------------------------------------------------- solution explanations ("how it works")
  // A problem may carry an `explain` object (authored in its meta.json, passed straight through by build_exams):
  //   { intuition, approach: [..] | md, complexity: {time, space}, engineer, viz: {caption, cells, steps} }
  // explainHtml renders the panel beside the model solution; mountVizIn turns each viz spec into an interactive,
  // play/step animation. The goal (Tony, 30 Dec): build intuition — the idea, a run you can watch, and how the
  // engineer who built it was thinking.
  function explainHtml(q) {
    var e = q && q.explain;
    if (!e) return '';
    var h = '<div class="explain"><div class="explain-head"><h3>How it works</h3><p class="muted">The idea, a run you can watch, and how to think like the engineer who built it.</p></div>';
    if (e.intuition) h += '<section class="ex-sec"><h4>The idea</h4><div class="ex-prose">' + md(e.intuition) + '</div></section>';
    if (e.viz) h += '<section class="ex-sec"><h4>Watch it run</h4><div class="viz" data-viz="' + esc(JSON.stringify(e.viz)) + '"></div></section>';
    if (e.approach) { var steps = Array.isArray(e.approach) ? e.approach : [e.approach];
      h += '<section class="ex-sec"><h4>The approach</h4><ol class="ex-steps">' + steps.map(function (s) { return '<li>' + md(s) + '</li>'; }).join('') + '</ol></section>'; }
    if (e.complexity) h += '<section class="ex-sec ex-cx"><h4>Complexity</h4><div class="cx-badges"><span class="cx-badge">Time <b>' + esc(e.complexity.time) + '</b></span><span class="cx-badge">Space <b>' + esc(e.complexity.space) + '</b></span></div>' + (e.complexity.note ? '<p class="ex-prose">' + md(e.complexity.note) + '</p>' : '') + '</section>';
    if (e.engineer) h += '<section class="ex-sec ex-eng"><h4>Think like the engineer</h4><div class="ex-prose">' + md(e.engineer) + '</div></section>';
    return h + '</div>';
  }
  // A declarative step-player: an array of cells, then steps that focus/mark cells, show a running value and a caption.
  // It plays on its own (requestAnimationFrame, self-stopping when detached), or you can step through it by hand.
  function mountVizIn(root) {
    $$('.viz[data-viz]', root).forEach(function (n) {
      var spec; try { spec = JSON.parse(n.getAttribute('data-viz')); } catch (e) { return; }
      n.removeAttribute('data-viz'); buildViz(n, spec);
    });
  }
  function buildViz(node, spec) {
    spec = spec || {}; var cells = spec.cells || [], steps = spec.steps || [];
    if (!steps.length) { node.innerHTML = ''; return; }
    var cellHtml = cells.map(function (c, i) {
      var idx = c.label != null ? esc(String(c.label)) : (c.noIndex ? '' : String(i));
      return '<div class="viz-cell" data-i="' + i + '">' + (idx === '' ? '' : '<span class="vc-i">' + idx + '</span>') + '<span class="vc-v">' + esc(String(c.v)) + '</span></div>';
    }).join('');
    node.innerHTML = '<div class="viz-wrap">' + (spec.caption ? '<div class="viz-title">' + esc(spec.caption) + '</div>' : '') +
      '<div class="viz-cells">' + cellHtml + '</div>' +
      '<div class="viz-read"><span class="viz-acc tnum" aria-live="polite"></span></div>' +
      '<div class="viz-cap" aria-live="polite"></div>' +
      '<div class="viz-ctrl"><button type="button" class="viz-btn viz-prev" aria-label="Previous step">‹</button>' +
      '<button type="button" class="viz-btn viz-play" aria-label="Play">▶</button>' +
      '<button type="button" class="viz-btn viz-next" aria-label="Next step">›</button>' +
      '<div class="viz-bar"><i></i></div><span class="viz-step tnum"></span></div></div>';
    var cellEls = $$('.viz-cell', node), acc = $('.viz-acc', node), cap = $('.viz-cap', node),
        bar = $('.viz-bar i', node), stepLbl = $('.viz-step', node), playBtn = $('.viz-play', node);
    var cur = -1, playing = false, lastT = 0;
    function render(k) {
      cur = k; var s = steps[k] || {}, focus = s.focus || [], done = s.done || [], mark = s.mark || [];
      cellEls.forEach(function (el, i) {
        el.classList.toggle('focus', focus.indexOf(i) >= 0);
        el.classList.toggle('done', done.indexOf(i) >= 0 || (s.doneTo != null && i <= s.doneTo));
        el.classList.toggle('mark', mark.indexOf(i) >= 0);
      });
      acc.textContent = s.acc || ''; acc.classList.remove('pulse'); void acc.offsetWidth; if (s.acc) acc.classList.add('pulse');
      cap.innerHTML = s.note ? md(s.note) : '';
      bar.style.width = ((k + 1) / steps.length * 100) + '%'; stepLbl.textContent = (k + 1) + ' / ' + steps.length;
    }
    function go(k) { render(k < 0 ? 0 : k >= steps.length ? steps.length - 1 : k); }
    function setPlay(on) { playing = on; playBtn.textContent = on ? '❚❚' : '▶'; playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play'); lastT = 0; if (on) requestAnimationFrame(tick); }
    function tick(t) {
      if (!playing || !document.contains(node)) { playing = false; return; }
      if (!lastT) lastT = t;
      if (t - lastT >= (reduced() ? 550 : 1150)) { lastT = t; if (cur >= steps.length - 1) { setPlay(false); return; } render(cur + 1); }
      requestAnimationFrame(tick);
    }
    $('.viz-prev', node).addEventListener('click', function () { setPlay(false); go(cur - 1); });
    $('.viz-next', node).addEventListener('click', function () { setPlay(false); go(cur + 1); });
    playBtn.addEventListener('click', function () { if (cur >= steps.length - 1) render(0); setPlay(!playing); });
    render(0);
  }

  // ---------------------------------------------------------------- course rules check
  var C_KEYWORDS = { 'if': 1, 'for': 1, 'while': 1, 'switch': 1, 'return': 1, 'sizeof': 1, 'do': 1, 'else': 1, 'case': 1 };
  var C_TYPES = /^(int|char|bool|double|float|long|short|unsigned|signed|void)$/;
  var ALLOWED = { printf: 1, scanf: 1, malloc: 1, free: 1, exit: 1, printIDontKnow: 1, read_arr: 1 };
  // The library functions each homework header provides, so a question can allow a header in full
  // (e.g. "stdio.h") or just named functions (e.g. "malloc"). stdbool.h is macros only — no calls.
  var HW_HEADERS = { 'stdio.h': 1, 'stdbool.h': 1, 'stdlib.h': 1 };
  function set(names) { var o = {}; names.split(' ').forEach(function (f) { o[f] = 1; }); return o; }
  var HW_STDIO = set('printf scanf getchar putchar puts gets fgets fgetc getc putc fputs fputc fprintf fscanf sprintf sscanf snprintf ungetc');
  var HW_STDLIB = set('malloc calloc realloc free exit abs labs llabs atoi atol strtol strtoul rand srand qsort bsearch');
  // Legacy default when a question names no per-question allow-list ("lib"): all of stdio.h + stdlib.h.
  var HW_LIB = {}; [HW_STDIO, HW_STDLIB].forEach(function (s) { Object.keys(s).forEach(function (f) { HW_LIB[f] = 1; }); });
  // Expand a question's "lib" list — header tokens (stdio.h / stdlib.h / stdbool.h) or bare function
  // names — into the set of library functions it permits. Undefined "lib" ⇒ the legacy default.
  function hwAllowed(lib) {
    if (lib === undefined) return HW_LIB;
    var o = {};
    (lib || []).forEach(function (t) {
      if (t === 'stdio.h') Object.keys(HW_STDIO).forEach(function (f) { o[f] = 1; });
      else if (t === 'stdlib.h') Object.keys(HW_STDLIB).forEach(function (f) { o[f] = 1; });
      else if (t !== 'stdbool.h') o[t] = 1;
    });
    return o;
  }
  // A function's length as the homework counts it: the lines between its opening and closing brace, blank lines and
  // comment-only lines left out.
  function fnLengths(code) {
    var out = [], re = /\b([A-Za-z_]\w*)\s*\([^;{}()]*\)\s*\{/g, m;
    while ((m = re.exec(code))) {
      if (C_KEYWORDS[m[1]]) continue;
      var f = extractFn(code, m[1]);
      if (!f) continue;
      var lines = f.slice(f.indexOf('{') + 1, f.lastIndexOf('}')).split('\n');
      if (lines.length) { lines.shift(); lines.pop(); }
      out.push({ name: m[1], lines: lines.filter(function (l) { return /\S/.test(l); }).length });
    }
    return out;
  }
  function stripC(src) {
    return src.replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
      .replace(/\/\/[^\n]*/g, '').replace(/"(\\.|[^"\\\n])*"/g, '""').replace(/'(\\.|[^'\\\n])*'/g, "' '");
  }
  function extractFn(src, name) {
    var re = new RegExp('\\b' + name + '\\s*\\([^;{]*\\)\\s*\\{', 'g'), m, last = null;
    while ((m = re.exec(src))) last = m;
    if (!last) return null;
    var i = src.indexOf('{', last.index), d = 0;
    for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (d === 0) return src.slice(last.index, i + 1); } }
    return null;
  }
  // The function a question asks for, and its parameters, read from the signature.
  function sigName(sig) { var m = /([A-Za-z_]\w*)\s*\(/.exec(sig || ''); return m ? m[1] : ''; }
  function paramList(text) {
    var m = /\(([^)]*)\)/.exec(text || '');
    if (!m || !m[1].trim() || m[1].trim() === 'void') return [];
    return m[1].split(',').map(function (p) { var mm = /([A-Za-z_]\w*)\s*(\[[^\]]*\]\s*)*$/.exec(p.trim()); return { name: mm ? mm[1] : '', ptr: /\[|\*/.test(p) }; });
  }
  // The code the student wrote: the source without the skeleton's functions they left unchanged (main, read_arr, ...).
  function ownC(src, skeleton) {
    var code = stripC(src), given = stripC(skeleton), re = /\b([A-Za-z_]\w*)\s*\([^;{}()]*\)\s*\{/g, m;
    while ((m = re.exec(given))) {
      if (C_KEYWORDS[m[1]]) continue;
      var f = extractFn(given, m[1]), own = f && extractFn(code, m[1]);
      if (own && own.replace(/\s+/g, '') === f.replace(/\s+/g, '')) code = code.replace(own, ' ');
    }
    return code;
  }
  function usesLoop(src, skeleton) { return /\b(for|while|do)\b/.test(ownC(src, skeleton)); }
  var LOOP_WARN = 'Uses a loop (for/while/do). This question allows recursion only, so the course gives it 0.';
  // Does fn write to its array parameter `a`: arr[i] = …, ++arr[i], *(arr + i) = …, a pointer copy that writes, or a
  // helper that writes the parameter the array is passed in (followed a few calls deep).
  function writesParam(code, fn, a, depth) {
    var whole = extractFn(code, fn);
    if (!whole || depth > 3) return false;
    var body = whole.slice(whole.indexOf('{')), names = [a], m;
    var alias = new RegExp('\\*\\s*([A-Za-z_]\\w*)\\s*=\\s*&?\\s*' + a + '\\b', 'g');
    while ((m = alias.exec(body))) names.push(m[1]);
    for (var i = 0; i < names.length; i++) {
      var x = names[i];
      if (new RegExp('\\b' + x + '\\s*\\[[^\\]]*\\]\\s*(=(?!=)|[-+*/%&|^]=|<<=|>>=|\\+\\+|--)').test(body)) return true;
      if (new RegExp('(\\+\\+|--)\\s*' + x + '\\s*\\[').test(body)) return true;
      if (new RegExp('(^|[;{}])\\s*\\*\\s*(' + x + '|\\(\\s*' + x + '\\s*[-+][^)]*\\))\\s*(=(?!=)|[-+*/%]=|\\+\\+|--)').test(body)) return true;
      if (new RegExp('(\\+\\+|--)\\s*\\*\\s*\\(?\\s*' + x + '\\b|\\(\\s*\\*\\s*' + x + '\\s*\\)\\s*(\\+\\+|--)').test(body)) return true;
    }
    var call = /\b([A-Za-z_]\w*)\s*\(/g;
    while ((m = call.exec(body))) {
      var callee = m[1];
      if (C_KEYWORDS[callee] || ALLOWED[callee] || callee === fn) continue;
      var def = extractFn(code, callee);
      if (!def) continue;
      var j = m.index + m[0].length, d = 1, cur = '', args = [];
      for (; j < body.length && d > 0; j++) {
        var ch = body[j];
        if (ch === '(') d++;
        else if (ch === ')') { d--; if (!d) break; }
        if (ch === ',' && d === 1) { args.push(cur); cur = ''; } else cur += ch;
      }
      args.push(cur);
      var params = paramList(def.slice(0, def.indexOf('{')));
      for (var k = 0; k < args.length && k < params.length; k++) {
        var t = args[k].trim();
        if (names.some(function (x) { return new RegExp('^&?\\s*' + x + '\\b').test(t); }) && params[k].ptr && writesParam(code, callee, params[k].name, depth + 1)) return true;
      }
    }
    return false;
  }
  // The `static` declarations that are VARIABLES (file- or block-scope), normalized. A `static`
  // that begins a function definition or prototype is linkage on a function, not a variable, and
  // is left out; a function-pointer variable (its name wrapped in parens) is still returned.
  // Comments and strings must already be blanked (stripC); strip preprocessor lines first.
  function staticVarDecls(code) {
    var out = [], re = /\bstatic\b/g, m;
    while ((m = re.exec(code))) {
      var rest = code.slice(m.index + 6), cut = rest.search(/[;{=]/);
      var head = cut < 0 ? rest : rest.slice(0, cut);   // `static` up to the first ; { or =
      var isFn = false, idp = /([A-Za-z_]\w*)\s*\(/g, mm;
      while ((mm = idp.exec(head))) {                   // a plain name right before "(" ⇒ a function
        if (!C_TYPES.test(mm[1]) && !C_KEYWORDS[mm[1]]) { isFn = true; break; }
      }
      if (!isFn) out.push(head.replace(/\s+/g, ' ').trim());
    }
    return out;
  }
  function rulesCheck(src, skeleton, q) {
    q = q || {};
    var code = stripC(src), warn = [], allow = {};
    (q.allow || []).forEach(function (f) { allow[f] = 1; });
    var noPre = code.replace(/^\s*#.*$/gm, '');
    var defined = {}, m, re = /\b([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/g;
    while ((m = re.exec(noPre))) defined[m[1]] = 1;
    var reMacro = /^\s*#\s*define\s+([A-Za-z_]\w*)\(/gm;
    while ((m = reMacro.exec(code))) defined[m[1]] = 1;
    // Homework: the allowed library functions are per question (its "lib", from the set's PDF), and
    // only the student's OWN code is checked — a library call inside an unchanged provided helper
    // (e.g. calloc in a given readArray) is not the student's and is never flagged.
    var hwLib = q.hw ? hwAllowed(q.lib) : null;
    var scanSrc = q.hw ? ownC(src, skeleton).replace(/^\s*#.*$/gm, '') : noPre;
    var bad = {}, re2 = /\b([A-Za-z_]\w*)\s*\(/g;
    while ((m = re2.exec(scanSrc))) {
      var n = m[1];
      if (C_KEYWORDS[n] || defined[n] || ALLOWED[n] || allow[n] || C_TYPES.test(n) || (q.hw && hwLib[n])) continue;
      if (/^(midterm_quiz|mt|exam|interview)_q\d$/.test(n)) continue;
      bad[n] = 1;
    }
    var badList = Object.keys(bad);
    if (badList.length) {
      var note;
      if (!q.hw) note = '. Only printf/scanf are allowed unless the question says otherwise.';
      else if (q.lib !== undefined) {
        var okStdlib = Object.keys(HW_STDLIB).filter(function (f) { return hwLib[f]; });
        note = '. This question allows, from stdlib.h, only ' + (okStdlib.length ? okStdlib.join(', ') : 'nothing') + '.';
      } else note = '. The homework allows stdio.h, stdbool.h and stdlib.h only.';
      warn.push('Calls library functions: ' + badList.map(function (x) { return x + '()'; }).join(', ') + note);
    }
    if (q.hw) {
      var inc = /^\s*#\s*include\s*[<"]([^>"]+)[>"]/gm, hs = [];
      while ((m = inc.exec(code))) if (!HW_HEADERS[m[1]]) hs.push(m[1]);
      if (hs.length) warn.push('Includes ' + hs.join(', ') + '. The homework allows stdio.h, stdbool.h and stdlib.h only.');
      var own = ownC(src, skeleton);
      if (q.no_arrays && /\[/.test(own)) warn.push('Uses an array. This question forbids arrays.');
      (q.forbid || []).forEach(function (f) { if (new RegExp('\\b' + f + '\\s*\\(').test(own)) warn.push('Calls ' + f + '(). ' + (q.forbid_why || 'This question forbids it.')); });
      if (q.max_fn_lines) fnLengths(own).forEach(function (f) { if (f.lines > q.max_fn_lines) warn.push(f.name + '() is ' + f.lines + ' lines long; the homework allows ' + q.max_fn_lines + ' (counted between the braces, blank and comment-only lines left out).'); });
    }
    var svAll = staticVarDecls(noPre);
    if (svAll.length) {
      var skelSV = {};
      staticVarDecls(stripC(String(skeleton || '')).replace(/^\s*#.*$/gm, '')).forEach(function (d) { skelSV[d] = 1; });
      var sv = svAll.filter(function (d) { return !skelSV[d]; });   // not ones the skeleton already has
      if (sv.length) warn.push('Uses a static variable (' + sv.slice(0, 3).map(function (d) { return d.slice(0, 40); }).join('; ') + '). Static variables are not allowed in this course (static functions are fine).');
    }
    var depth = 0, stmt = '', globals = [];
    for (var i = 0; i < noPre.length; i++) {
      var ch = noPre[i];
      if (ch === '{') { if (depth === 0 && /=\s*$/.test(stmt) && !/^\s*static\b/.test(stmt)) globals.push(stmt.trim()); depth++; stmt = ''; continue; }
      if (ch === '}') { depth--; stmt = ''; continue; }
      if (depth !== 0) continue;
      if (ch === ';') {
        var s = stmt.trim();
        if (s && !/^static\b/.test(s) && s.replace(/\[[^\]]*\]/g, '').indexOf('(') < 0 && !/^typedef\b/.test(s) && !/^(struct|enum|union)\b[^=]*$/.test(s)) globals.push(s);
        stmt = '';
      } else stmt += ch;
    }
    if (globals.length) warn.push('Declares global variables (' + globals.slice(0, 3).map(function (g) { return g.replace(/\s+/g, ' ').slice(0, 40); }).join('; ') + '). Globals are not allowed.');
    var a = extractFn(stripC(src), 'main'), b = extractFn(stripC(String(skeleton || '')), 'main');
    // norm drops all whitespace, so pointer spacing (int* x vs int *x) and layout never matter;
    // stripC has already removed comments and blanked strings.
    var norm = function (x) { return (x || '').replace(/printIDontKnow\s*\(\s*\)\s*;/g, '').replace(/\s+/g, ''); };
    if (!a) warn.push('main() is missing.');
    else if (!q.whole_program) {
      if (b) { if (norm(a) !== norm(b)) warn.push('main() was changed. The exam forbids changing main (except uncommenting printIDontKnow).'); }
      else warn.push('main() was not checked: no reference skeleton for this question.');
    }
    if (q.no_loops && usesLoop(src, skeleton)) warn.push(LOOP_WARN);
    if (q.readonly_array) {
      var fn = sigName(q.signature);
      paramList(q.signature).forEach(function (p) { if (p.ptr && writesParam(code, fn, p.name, 0)) warn.push('Changes ' + p.name + ', which the question forbids (not even temporarily).'); });
    }
    return warn;
  }

  // C# (Bagrut). A skeleton is the student's part, then the line CS_GIVEN, then the given part (Main, the test reader,
  // methods the question gives). Grading always uses the skeleton's own given part, so an edit there changes nothing
  // (and cannot make a destroyed queue look restored); the student's part is checked against the question's rules,
  // which on the Bagrut cost the whole answer: recursion only (no loops), and no arrays or linked lists.
  var CS_GIVEN = '// ---- Given: do not change anything below this line ----';
  function csSplit(src) { var i = String(src).indexOf(CS_GIVEN); return i < 0 ? null : { own: src.slice(0, i), given: src.slice(i) }; }
  function csGraded(src, skeleton) { var a = csSplit(src), b = csSplit(skeleton); return a && b ? a.own + b.given : src; }
  function csOwn(src) { var a = csSplit(src); return stripC(a ? a.own : src); }
  var CS_LOOP_WARN = 'Uses a loop (for/foreach/while/do). This question allows recursion only: 0 points, as on the Bagrut.';
  var CS_ARRAY_WARN = 'Uses an array, a list or a chain of nodes. This question forbids them: 0 points, as on the Bagrut.';
  function csUsesLoop(src) { return /\b(for|foreach|while|do)\b/.test(csOwn(src)); }
  function csUsesArray(src) { return /\[|\b(List|ArrayList|Dictionary|HashSet|LinkedList|SortedList|SortedSet|SortedDictionary|Node)\s*</.test(csOwn(src)) || /\.\s*(ToArray|ToList)\s*\(/.test(csOwn(src)); }
  var CS_EMPTY_WARN = 'Your part is still the skeleton as it was given: an answer that was not written scores 0.';
  // the student's part, comments and spacing aside, is the skeleton's own (the stub's "return 0;" is not an answer)
  function csUnchanged(src, skeleton) {
    var a = csSplit(src), b = csSplit(skeleton || '');
    return !!(a && b) && stripC(a.own).replace(/\s+/g, '') === stripC(b.own).replace(/\s+/g, '');
  }
  function csRulesCheck(src, skeleton, q) {
    q = q || {};
    var warn = [], a = csSplit(src), b = csSplit(skeleton);
    if (csUnchanged(src, skeleton)) warn.push(CS_EMPTY_WARN);
    if (!a) warn.push('The line "' + CS_GIVEN + '" is missing, so the given code could not be told apart from yours. Keep that line and write above it.');
    else if (b && a.given.replace(/\s+/g, '') !== b.given.replace(/\s+/g, '')) warn.push('The given code below the line "' + CS_GIVEN + '" was changed. It is graded with the original given code.');
    if (q.no_loops && csUsesLoop(src)) warn.push(CS_LOOP_WARN);
    if (q.no_arrays && csUsesArray(src)) warn.push(CS_ARRAY_WARN);
    return warn;
  }
  // The same answer (the first line of output) on every hidden test, where the tests expect different answers: the
  // method computes nothing ("return false;"), and the Bagrut gives such an answer no points.
  var CS_CONST_WARN = 'Gives the same answer on every hidden test, but the tests expect different answers: 0 points, as on the Bagrut.';
  function csConstant(rs, tests) {
    function first(s) { return normOut(s || '').split('\n')[0]; }
    if (!rs.length || rs.length !== tests.length) return false;
    var got = first(rs[0] && rs[0].out), want = {};
    for (var i = 0; i < rs.length; i++) if (first(rs[i] && rs[i].out) !== got) return false;
    tests.forEach(function (t) { want[first(t.o)] = 1; });
    return Object.keys(want).length > 1;
  }
  // A rule the Bagrut grades with 0 for the whole answer (and an answer that was never written).
  function csZero(src, q) { return !!((q.no_loops && csUsesLoop(src)) || (q.no_arrays && csUsesArray(src)) || csUnchanged(src, q.skeleton)); }

  // ---- A Program.cs written in Visual Studio without the line CS_GIVEN (the student's own project): its class's
  // methods are graded inside the skeleton, so it is graded like the editor. The class goes into a namespace of its
  // own, with the file's usings (Visual Studio adds System.Collections.Generic, whose Queue<T> would clash with
  // Unit4's in the given code), and derives from the skeleton's Program, so a method the question gives (IsMagic,
  // Size, ...) is the given one; the given Main reaches the student's methods through "using static". The file's Main,
  // its copies of given methods and its other classes (a copied Node<T>) are left out.
  // The source with comments, strings and chars blanked (same length, newlines kept), so its braces can be counted.
  function csMask(src) {
    var out = [], i = 0, n = src.length, j, c, d, pre, verb, q, e;
    function blank(a, b) { out.push(src.slice(a, b).replace(/[^\n]/g, ' ')); }
    while (i < n) {
      c = src.charAt(i); d = src.charAt(i + 1);
      if (c === '/' && d === '/') { j = src.indexOf('\n', i); if (j < 0) j = n; blank(i, j); i = j; continue; }
      if (c === '/' && d === '*') { j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; blank(i, j); i = j; continue; }
      pre = /^[@$]{0,2}/.exec(src.slice(i, i + 2))[0];
      q = src.charAt(i + pre.length);
      if (q === '"' || (q === "'" && !pre)) {
        verb = pre.indexOf('@') >= 0;
        for (j = i + pre.length + 1; j < n; j++) {
          e = src.charAt(j);
          if (verb && e === '"' && src.charAt(j + 1) === '"') { j++; continue; }
          if (!verb && e === '\\') { j++; continue; }
          if (e === q) { j++; break; }
          if (e === '\n' && !verb) break;
        }
        blank(i, j); i = j; continue;
      }
      out.push(c); i++;
    }
    return out.join('');
  }
  // The declarations and statements in M[a, b), each up to its ';' or its block's '}'.
  function csItems(M, a, b) {
    var items = [], i = a, s, p, c, open, close, k;
    while (i < b) {
      while (i < b && /\s/.test(M.charAt(i))) i++;
      if (i >= b) break;
      for (s = i, p = 0; i < b; i++) {
        c = M.charAt(i);
        if (p === 0 && (c === '{' || c === ';' || c === '}')) break;
        if (c === '(' || c === '[') p++; else if ((c === ')' || c === ']') && p > 0) p--;
      }
      if (i >= b || M.charAt(i) === '}') { if (i > s) items.push({ start: s, end: i, head: M.slice(s, i) }); i++; continue; }
      if (M.charAt(i) === ';') { items.push({ start: s, end: i + 1, head: M.slice(s, i) }); i++; continue; }
      for (open = i, close = i, p = 0; close < b; close++) { c = M.charAt(close); if (c === '{') p++; else if (c === '}' && --p === 0) break; }
      if (close >= b) close = b - 1;
      for (i = k = close + 1; k < b && /[ \t]/.test(M.charAt(k)); k++);
      if (M.charAt(k) === ';') i = k + 1;
      items.push({ start: s, open: open, close: close, end: i, head: M.slice(s, open) });
    }
    return items;
  }
  var CS_MODS = 'public|private|protected|internal|static|async|unsafe|override|virtual|new|sealed|extern|abstract|partial';
  var CS_NOT_TYPE = new RegExp('^(' + CS_MODS + '|if|while|for|foreach|switch|using|lock|catch|return|await|else|throw|yield|case|goto|do|try|finally|checked|unchecked|fixed|var|namespace|class|struct|record|interface|enum|delegate|event|operator)$');
  var CS_DECL = new RegExp('^((?:(?:' + CS_MODS + ')\\s+)*)([A-Za-z_][\\w.]*(?:\\s*<[^()]*>)?(?:\\s*\\[[\\s,]*\\])*\\??)\\s+([A-Za-z_]\\w*)\\s*(?:<[^()]*>)?\\s*\\(');
  // A method's name, number of parameters, and where its modifiers are (offsets in the item's head), or null.
  function csDecl(head) {
    var lead = /^\s*(?:\[[^\]]*\]\s*)*/.exec(head)[0].length, m = CS_DECL.exec(head.slice(lead));
    if (!m || CS_NOT_TYPE.test(m[2]) || CS_NOT_TYPE.test(m[3])) return null;
    var i = lead + m[0].length, p = 1, commas = 0, any = false, c;
    for (; i < head.length; i++) {
      c = head.charAt(i);
      if (c === '(' || c === '<' || c === '[') p++;
      else if ((c === ')' || c === '>' || c === ']') && --p === 0) break;
      else if (c === ',' && p === 1) commas++;
      if (/\S/.test(c)) any = true;
    }
    return { name: m[3], arity: any ? commas + 1 : 0, modAt: lead, modLen: m[1].length, mods: m[1] };
  }
  // Every class (struct, record) of the file, nested ones too, with its members.
  function csClasses(M) {
    var out = [];
    (function walk(a, b) {
      csItems(M, a, b).forEach(function (it) {
        if (it.open == null) return;
        if (/(^|\s)(class|struct|record)\s+[A-Za-z_]/.test(it.head)) {
          var ms = csItems(M, it.open + 1, it.close);
          ms.forEach(function (x) { x.decl = x.open != null || /=>/.test(x.head) ? csDecl(x.head) : null; });
          out.push({ name: (/\b(?:class|struct|record)\s+(\w+)/.exec(it.head) || [])[1], start: it.start, open: it.open, close: it.close, items: ms });
          walk(it.open + 1, it.close);
        } else if (/(^|\s)namespace\s+[\w.]+\s*$/.test(it.head)) walk(it.open + 1, it.close);
      });
    })(0, M.length);
    return out;
  }
  // The file's using directives (at the top and inside its namespaces), as written.
  function csUsings(src, M) {
    var out = [];
    (function walk(a, b) {
      csItems(M, a, b).forEach(function (it) {
        if (it.open == null && /^\s*(global\s+)?using\s+(static\s+)?[\w.]+\s*(=\s*[\w.<>,\s]+)?$/.test(it.head)) out.push(src.slice(it.start, it.end).replace(/^\s*global\s+/, '').trim());
        else if (it.open != null && /(^|\s)namespace\s+[\w.]+\s*$/.test(it.head)) walk(it.open + 1, it.close);
      });
    })(0, M.length);
    return out;
  }
  // The methods the student writes (the skeleton's Program above the line) and the ones it gives (below it).
  function csSkeletonParts(skeleton) {
    var sk = String(skeleton || ''), cut = sk.indexOf(CS_GIVEN), M = csMask(sk), prog = null, want = [], given = {}, types = [];
    if (cut < 0) return null;
    // the skeleton's own types (the given reader TestIO): in the student's namespace their names
    // must still mean these (its usings could bring a type of the same name)
    csItems(M, 0, M.length).forEach(function (it) {
      var m = it.open != null && /(?:^|\s)(?:class|struct|record|interface|enum)\s+([A-Za-z_]\w*)\s*(<?)/.exec(it.head);
      if (m && !m[2] && m[1] !== 'Program') types.push(m[1]);
    });
    csClasses(M).forEach(function (c) { if (c.name === 'Program' && !prog) prog = c; });
    if (!prog) return null;
    prog.items.forEach(function (it) {
      if (!it.decl) return;
      if (it.start < cut) { if (want.indexOf(it.decl.name) < 0) want.push(it.decl.name); }
      else given[it.decl.name + '/' + it.decl.arity] = 1;
    });
    return { sk: sk, cut: cut, prog: prog, want: want, given: given, types: types, head: sk.slice(0, prog.start) };
  }
  var CS_ADOPT_NOTE = 'Read as a Program.cs from your own Visual Studio project (it has no line "// ---- Given …"): your class’s methods were graded with the skeleton’s Main and the methods the question gives. "Submitted code" below shows exactly what was graded.';
  // { src: the file as a skeleton answer } or { error } when it has no class with the question's method.
  function csAdopt(src, skeleton) {
    var P = csSkeletonParts(skeleton);
    if (!P || !P.want.length) return { error: 'This question’s skeleton could not be read.' };
    var M = csMask(src), best = null, bestN = 0, edits = [], body, usings = csUsings(src, M);
    csClasses(M).forEach(function (c) {
      var k = c.items.filter(function (x) { return x.decl && P.want.indexOf(x.decl.name) >= 0; }).length;
      if (k > bestN) { best = c; bestN = k; }
    });
    function fixMods(it, top) {
      var d = it.decl, mods = d.mods.replace(new RegExp('\\b(public|private|protected|internal' + (top ? '|static' : '') + ')\\s+', 'g'), '');
      return 'public ' + (top ? 'static ' : '') + mods;
    }
    function dropped(it) { return it.decl.name === 'Main' || P.given[it.decl.name + '/' + it.decl.arity]; }
    function typeName(it) { var m = it.open != null && /(?:^|\s)(?:class|struct|record|interface|enum)\s+([A-Za-z_]\w*)/.exec(it.head); return m ? m[1] : ''; }
    if (best) {
      best.items.forEach(function (it) {
        // left out: its Main, its copies of the methods and the types the question gives
        if (it.decl ? dropped(it) : P.types.indexOf(typeName(it)) >= 0) { var s = it.start; while (s > best.open + 1 && /[ \t]/.test(src.charAt(s - 1))) s--; edits.push({ a: s, b: it.end, t: '' }); }
        else if (it.decl && P.want.indexOf(it.decl.name) >= 0) edits.push({ a: it.start + it.decl.modAt, b: it.start + it.decl.modAt + it.decl.modLen, t: fixMods(it, false) });
      });
      edits.sort(function (x, y) { return y.a - x.a; });
      body = src.slice(best.open + 1, best.close);
      edits.forEach(function (e) { body = body.slice(0, e.a - best.open - 1) + e.t + body.slice(e.b - best.open - 1); });
      body = body.replace(/\n[ \t]*\n([ \t]*\n)+/g, '\n\n').replace(/^[ \t]*\n([ \t]*\n)*/, '\n');
    } else {
      // top-level statements (a .NET 6+ project): the file's own functions become the class's methods
      var fns = csItems(M, 0, M.length).filter(function (it) { if (it.open == null && !/=>/.test(it.head)) return false; it.decl = csDecl(it.head); return it.decl && !/(^|\s)(class|struct|record|namespace)\s/.test(it.head); });
      if (!fns.some(function (it) { return P.want.indexOf(it.decl.name) >= 0; })) return null;
      body = '\n' + fns.filter(function (it) { return !dropped(it); }).map(function (it) {
        var t = src.slice(it.start, it.end), a = it.decl.modAt, b = a + it.decl.modLen;
        return '        ' + t.slice(0, a) + fixMods(it, true) + t.slice(b);
      }).join('\n\n') + '\n    ';
    }
    var own = P.head.replace(/\s*$/, '\n') + 'using static AlooStudent.Program;\n\n' +
      '// Graded from a Program.cs without the "Given" line: its class, with its usings, is in the namespace AlooStudent;\n' +
      '// Main and the methods the question gives are the skeleton’s, below.\n' +
      'namespace AlooStudent\n{\n' + P.types.map(function (t) { return '    using ' + t + ' = global::' + t + ';\n'; }).join('') + usings.map(function (u) { return '    ' + u + '\n'; }).join('') + (usings.length ? '\n' : '') +
      '    public class Program : global::Program\n    {' + body + '}\n}\n\npublic class Program\n{\n    ';
    return { src: own + P.sk.slice(P.cut) };
  }
  // The answer to grade: the source itself when it keeps the line CS_GIVEN, else the Visual Studio file adopted
  // ({ src, note }); { error } when a file without the line has no class with the question's method.
  function csPrepare(src, skeleton) {
    if (csSplit(src)) return { src: src };
    var r = csAdopt(src, skeleton);
    if (!r) {
      var P = csSkeletonParts(skeleton), names = P ? P.want.join(' and ') : 'the method';
      return { error: 'Your Program.cs has no line "// ---- Given …" and no class with ' + names + '. Write ' + names + ' in your class Program with the header the question gives, or download the skeleton and write your answer above that line.' };
    }
    return r.error ? r : { src: r.src, note: CS_ADOPT_NOTE };
  }

  // ---------------------------------------------------------------- diff
  function diffHtml(got, exp) {
    var i = 0;
    while (i < got.length && i < exp.length && got[i] === exp[i]) i++;
    if (i === got.length && i === exp.length) return esc(got);
    if (i >= got.length) return esc(got) + '<span class="diff" title="missing output from here"> </span>';
    return esc(got.slice(0, i)) + '<span class="diff">' + esc(got[i]) + '</span>' + esc(got.slice(i + 1));
  }
  function verdictOf(r, exp, q) {
    if (!r) return { ok: false, why: 'Not run' };
    if (r.kind === 'tle') return { ok: false, why: 'Time limit exceeded (' + (TEST_TL_MS / 1000) + ' s) — infinite loop?' };
    if (r.kind === 'ole') return { ok: false, why: 'Output limit exceeded (64 KB)' };
    if (r.kind === 'trap') return { ok: false, why: 'Runtime error: ' + runtimeMsg(r.trap) };
    if (q && q.exact) return exactVerdict(r, exp, q);
    var ok = normOut(r.out) === normOut(exp);
    return { ok: ok, why: ok ? '' : 'Wrong output' };
  }
  // Homework is graded like Gradescope: the output byte for byte (a missing or extra space or newline fails the test)
  // and main's return value 0. "final_newline": "either" accepts the last newline missing, where the set doesn't say.
  function exactVerdict(r, exp, q) {
    var got = String(r.out).replace(/\r/g, ''), want = String(exp);
    if (q.final_newline === 'either') { got = got.replace(/\n$/, ''); want = want.replace(/\n$/, ''); }
    // the same characters once every space, tab and newline is taken out: only the whitespace is off
    if (got !== want) return { ok: false, why: got.replace(/\s+/g, '') === want.replace(/\s+/g, '') ? 'Wrong output: right text, but the spaces or newlines differ (Gradescope compares them too)' : 'Wrong output' };
    if (r.exit) return { ok: false, why: 'main returned ' + r.exit + ': it must return 0 in every case' };
    return { ok: true, why: '' };
  }
  function runtimeMsg(t) {
    t = String(t || '');
    if (/divide by zero|division by zero/i.test(t)) return 'division by zero';
    if (/call stack|stack size/i.test(t)) return 'stack overflow (runaway recursion?)';
    if (/out of bounds|memory access/i.test(t)) return 'memory access out of bounds';
    if (/unreachable/i.test(t)) return 'program aborted';
    if (/integer overflow/i.test(t)) return 'integer overflow in division (INT_MIN / -1?)';
    return t || 'crashed';
  }
  function runStatus(r) {
    return r.kind === 'ok' ? 'exit code ' + r.exit :
      r.kind === 'tle' ? 'stopped: time limit exceeded (' + RUN_TL_MS / 1000 + ' s), infinite loop?' :
      r.kind === 'ole' ? 'stopped: output limit exceeded' : 'runtime error: ' + runtimeMsg(r.trap);
  }
  function cleanCompilerMsg(s, fname) {
    return String(s || '').replace(/\/home\/student\//g, '').replace(/\/tmp\/main\.c/g, fname || 'main.c').trim();
  }

  // ---------------------------------------------------------------- editor wrapper
  function makeEditor(host, value, opts) {
    opts = opts || {};
    if (window.CodeMirror) {
      var cm = CodeMirror(host, {
        value: value, mode: opts.mode || 'text/x-csrc', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false,
        matchBrackets: true, autoCloseBrackets: true, styleActiveLine: true, viewportMargin: 30,
        extraKeys: Object.assign({
          'Tab': function (c) { if (c.somethingSelected()) c.indentSelection('add'); else c.replaceSelection('    ', 'end'); },
          'Shift-Tab': function (c) { c.indentSelection('subtract'); },
          'Cmd-/': 'toggleComment', 'Ctrl-/': 'toggleComment'
        }, opts.keys || {})
      });
      cm.getInputField().setAttribute('aria-label', 'Code editor');
      var marks = [], dmarks = [];
      // Breakpoints (C only): a click on a line number puts a red dot in the gutter, as in CLion. The dots live on the
      // document's lines, so each question keeps its own and they move with the code when lines are added above them.
      if (opts.debug) {
        cm.setOption('gutters', ['cm-bp', 'CodeMirror-linenumbers']);
        cm.on('gutterClick', function (c, line, gutter) { if (gutter === 'cm-bp' || gutter === 'CodeMirror-linenumbers') toggleBp(line); });
      }
      function toggleBp(line) {
        var info = cm.lineInfo(line);
        if (!info) return;
        var on = !(info.gutterMarkers && info.gutterMarkers['cm-bp']);
        cm.setGutterMarker(line, 'cm-bp', on ? el('<div class="cm-bp-dot" title="Breakpoint on line ' + (line + 1) + ' (click to remove)"></div>') : null);
        if (opts.onBp) opts.onBp();
      }
      return {
        cm: cm,
        breakpoints: function () { var out = []; cm.getDoc().eachLine(function (h) { if (h.gutterMarkers && h.gutterMarkers['cm-bp']) out.push(cm.getLineNumber(h) + 1); }); return out; },
        toggleBp: function (n) { toggleBp(n - 1); },
        markBps: function (bad) {   // lines with no code to stop at get a hollow dot
          cm.getDoc().eachLine(function (h) { var m = h.gutterMarkers && h.gutterMarkers['cm-bp']; if (m) { var n = cm.getLineNumber(h) + 1; m.classList.toggle('off', !!bad[n]); m.title = bad[n] ? 'No code to stop at on line ' + n + ': the debugger does not stop here' : 'Breakpoint on line ' + n + ' (click to remove)'; } });
        },
        cursorLine: function () { return cm.getCursor().line + 1; },
        readOnly: function (on) { cm.setOption('readOnly', on); cm.getWrapperElement().classList.toggle('cm-dbg-ro', !!on); },
        // the debugger's marks: o.line (the current statement's line), o.spans ([[l1,c1,l2,c2]], 1-based lines),
        // o.kind ('cur' | 'frame': a caller's line), o.inline ({line: text}, CLion's values at the end of lines)
        debugShow: function (o) {
          dmarks.forEach(function (m) { if (m.clear) m.clear(); else cm.removeLineClass(m.line, m.where, m.cls); }); dmarks = [];
          if (!o) return;
          cm.operation(function () {
            var cls = o.kind === 'frame' ? 'cm-dbg-frame' : 'cm-dbg-line';
            if (o.line) {
              var h = cm.addLineClass(o.line - 1, 'wrap', cls); if (h) dmarks.push({ line: h, where: 'wrap', cls: cls });
              var g = cm.addLineClass(o.line - 1, 'gutter', cls + '-g'); if (g) dmarks.push({ line: g, where: 'gutter', cls: cls + '-g' });
            }
            (o.spans || []).forEach(function (r) { dmarks.push(cm.markText({ line: r[0] - 1, ch: r[1] }, { line: r[2] - 1, ch: r[3] }, { className: o.kind === 'frame' ? 'cm-dbg-fspan' : 'cm-dbg-span' })); });
            Object.keys(o.inline || {}).forEach(function (n) {
              var ln = +n - 1, text = cm.getLine(ln);
              if (text == null) return;
              dmarks.push(cm.setBookmark({ line: ln, ch: text.length }, { widget: el('<span class="cm-dbg-inline">' + esc(o.inline[n]) + '</span>'), insertLeft: true }));
            });
          });
          if (o.line) cm.scrollIntoView({ line: o.line - 1, ch: 0 }, 90);
        },
        get: function () { return cm.getValue(); },
        set: function (v) { cm.setValue(v); cm.clearHistory(); },
        // like set, but Undo brings back what was there (an uploaded file put in the editor)
        replace: function (v) { if (cm.getValue() !== v) cm.setValue(v); },
        swap: function (doc) { return cm.swapDoc(doc); },
        onChange: function (fn) { cm.on('change', fn); },
        refresh: function () { cm.refresh(); },
        focus: function () { cm.focus(); },
        gotoLine: function (n) { cm.focus(); cm.setCursor({ line: n - 1, ch: 0 }); cm.scrollIntoView({ line: n - 1, ch: 0 }, 120); },
        markErrors: function (lines) {
          marks.forEach(function (l) { cm.removeLineClass(l, 'background', 'cm-err-line'); }); marks = [];
          (lines || []).forEach(function (n) { var h = cm.addLineClass(n - 1, 'background', 'cm-err-line'); if (h) marks.push(h); });
        }
      };
    }
    var ta = el('<textarea class="input" aria-label="Code editor" spellcheck="false" style="position:absolute;inset:0;height:100%;border:0;border-radius:0;font:13.5px/1.6 var(--f-mono);resize:none"></textarea>');
    ta.value = value; host.appendChild(ta);
    return {
      cm: null, get: function () { return ta.value; }, set: function (v) { ta.value = v; }, replace: function (v) { ta.value = v; }, onChange: function (fn) { ta.addEventListener('input', fn); },
      refresh: function () {}, focus: function () { ta.focus(); }, gotoLine: function () { ta.focus(); }, markErrors: function () {},
      breakpoints: function () { return []; }, toggleBp: function () {}, markBps: function () {}, cursorLine: function () { return 0; },
      readOnly: function (on) { ta.readOnly = !!on; }, debugShow: function () {}
    };
  }
  function errLines(stderr, fname) {
    var out = [], re = new RegExp(fname.replace('.', '\\.') + '\\((\\d+)(?:,\\d+)?\\)', 'g'), m;
    while ((m = re.exec(stderr))) out.push(+m[1]);
    return out;
  }
  // Compiler messages contain links like <a data-line="12">; clicking one moves the editor to that line.
  function wireLineLinks(root, goTo) {
    $$('a[data-line]', root).forEach(function (a) { a.addEventListener('click', function () { goTo(+a.dataset.line); }); });
  }
  function compilerHtml(stderr, fname, noLinks) {
    var text = esc(cleanCompilerMsg(stderr, fname));
    return noLinks ? text : text.replace(new RegExp(esc(fname).replace('.', '\\.') + '\\((\\d+)(?:,\\d+)?\\)', 'g'), function (s, n) { return '<a data-line="' + n + '">' + s + '</a>'; });
  }

  // ---------------------------------------------------------------- the debugger (C)
  // src/cdbg.js rewrites the program so that the real compiled program reports every statement it runs; the worker
  // runs it once and records that, and the page replays the record: forwards and backwards, breakpoints, the
  // variables of every call on the stack, the heap, a trace table and the call tree. Controls and keys are CLion's
  // (the course's IDE): F8 step over, F7 step into, Shift+F8 step out, F9 resume, Alt+F9 run to cursor, Ctrl+F8
  // breakpoint, Ctrl+F2 stop; Shift+F7 steps back (the recording allows it, CLion does not).
  var DBG_STEPS = 100000;
  var BUG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 7.5V6.5a3.5 3.5 0 0 1 7 0v1"/><rect x="6.5" y="7.5" width="11" height="12.5" rx="5.5"/><path d="M12 11.5V20M3 13.5h3.5M17.5 13.5H21M4 8.5l2.8 1.6M20 8.5l-2.8 1.6M4 19.5l2.8-1.8M20 19.5l-2.8-1.8"/></svg>';
  var DBG_BTNS = [
    ['restart', 'Restart', 'Back to the first step', '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>'],
    ['back', 'Back', 'Step back one step  ·  ← or Shift+F7', '<path d="M15 6l-6 6 6 6"/>'],
    ['over', 'Step over', 'Step over: run this line, function calls included, and stop at the next line  ·  Space, Enter, → or F8', '<path d="M4 15a8 8 0 0 1 15-3.5M19 6v5.5h-5.5"/><circle cx="12" cy="19" r="1.6"/>'],
    ['into', 'Step into', 'Step into: go inside the function this line calls  ·  ↓ or F7', '<path d="M12 4v11M7 10.5l5 5 5-5"/><circle cx="12" cy="20" r="1.6"/>'],
    ['out', 'Step out', 'Step out: finish this function and go back to the line that called it  ·  ↑ or Shift+F8', '<path d="M12 17V6M7 10.5l5-5 5 5"/><circle cx="12" cy="20" r="1.6"/>'],
    ['resume', 'Resume', 'Resume: run to the next breakpoint, or to the end  ·  R or F9', '<path d="M7 5v14M11 5l9 7-9 7z"/>']
  ];
  function dbgShort(v, max) {
    max = max || 6;
    if (!v) return '?';
    if (v.k === 'ptr') return v.to.kind === 'null' ? 'NULL' : '→ ' + v.to.label;
    if (v.k === 'arr') {
      if (v.str != null) return '"' + v.str + '"';
      return '{' + v.els.slice(0, max).map(function (e) { return dbgShort(e, 3); }).join(', ') + (v.n > max ? ', …' : '') + '}';
    }
    if (v.k === 'su') return '{' + v.kids.slice(0, 3).map(function (f) { return (f.n ? f.n + ': ' : '') + dbgShort(f.v, 3); }).join(', ') + (v.kids.length > 3 ? ', …' : '') + '}';
    return v.s;
  }
  function trunc1(t, n) { return t.length > n ? t.slice(0, n - 1) + '…' : t; }
  // o: {editor, host, fname(), inputs() -> [{label, input, output}] (the question's examples), getInput() (instead
  //     of inputs: the page's own input box), onOpen(), onClose(), extraHead (html with a [data-extra] button), onExtra()}
  function Debugger(o) {
    var D = window.AlooDbg, ed = o.editor, host = o.host;
    var M = null, tr = null, dbg = null, k = 0, kPrev = -1, selF = -1, tab = 'vars', plain = null, lines = [], seq = 0, active = false;
    var curInput = 0, custom = '', lastAct = '', cache = {}, exp = null, input = '';
    host.innerHTML = '<section class="dbg" aria-label="Debugger">' +
      '<div class="dbg-head"><span class="dbg-ttl">' + BUG_ICON + 'Debugger</span><span class="dbg-sub tnum" id="dbg-sub"></span>' + (o.extraHead || '') +
      '<button class="btn sm" type="button" id="dbg-stop" title="Stop debugging and edit the code again (Ctrl+F2)"><i class="dbg-sq" aria-hidden="true"></i>Stop</button></div>' +
      '<div class="dbg-in" id="dbg-in"></div><div class="dbg-body" id="dbg-body"></div></section>';
    function $b(sel) { return $(sel, host); }
    $b('#dbg-stop').addEventListener('click', function () { stop(); });
    if (o.onExtra && $b('[data-extra]')) $b('[data-extra]').addEventListener('click', o.onExtra);

    // ---- input: one of the question's examples, or your own
    function examples() { return o.inputs ? o.inputs() : []; }
    function paintInput() {
      var ex = examples(), box = $b('#dbg-in');
      if (o.getInput) { box.innerHTML = '<p class="dbg-note">Input: what is in the <b>Input (stdin)</b> box. Change it and press <b>Debug</b> again to follow another run.</p>'; return; }
      if (curInput > ex.length) curInput = 0;
      var own = curInput === ex.length;
      box.innerHTML = '<div class="dbg-in-row"><span class="dbg-lbl">Input</span><div class="seg dbg-seg" role="group" aria-label="Input to debug with">' +
        ex.map(function (e, i) { return '<button type="button" data-in="' + i + '" aria-pressed="' + (curInput === i) + '">' + esc(e.label) + '</button>'; }).join('') +
        '<button type="button" data-in="' + ex.length + '" aria-pressed="' + own + '">Your own</button></div>' +
        '<button class="btn sm" type="button" id="dbg-again">Debug with this input</button></div>' +
        '<textarea class="input dbg-stdin" id="dbg-stdin" rows="2" spellcheck="false" aria-label="Input for the program (stdin)"' + (own ? ' placeholder="Type the input your program reads with scanf"' : ' readonly') + '>' + esc(own ? custom : ex[curInput].input) + '</textarea>';
      $$('[data-in]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          curInput = +b.dataset.in; paintInput();
          if (curInput === examples().length) $b('#dbg-stdin').focus(); else start();
        });
      });
      $b('#dbg-stdin').addEventListener('input', function () { if (curInput === examples().length) custom = this.value; });
      $b('#dbg-again').addEventListener('click', function () { start(); });
    }
    function chosenInput() { if (o.getInput) return o.getInput(); var ex = examples(); return curInput < ex.length ? ex[curInput].input : custom; }
    function chosenExpected() { var ex = examples(); return !o.getInput && curInput < ex.length ? ex[curInput].output : null; }

    // ---- start: compile, record (in the worker), replay here
    function start() {
      var src = ed.get(), my = ++seq, fname = o.fname ? o.fname() : 'main.c';
      if (!active) { active = true; host.hidden = false; if (o.onOpen) o.onOpen(); }
      paintInput();
      ed.readOnly(true); ed.debugShow(null);
      M = null; cache = {}; plain = null; selF = -1;
      input = chosenInput(); exp = chosenExpected();
      body('<div class="dbg-wait" role="status"><span class="dbg-spin" aria-hidden="true"></span>Compiling and running your program step by step…</div>');
      sub('');
      grader.debug(src, fname, input).then(function (r) {
        if (my !== seq || !active) return;
        if (!r.ok) {
          ed.readOnly(false);
          if (r.stage === 'compile') {
            ed.markErrors(errLines(r.stderr, fname));
            body('<div class="dbg-msg bad"><b>The code does not compile</b>, so there is nothing to step through yet. Fix the error below and press <b>Debug</b> again.</div><pre class="cerr dbg-cerr">' + compilerHtml(r.stderr, fname) + '</pre>');
            wireLineLinks(host, function (n) { ed.gotoLine(n); });
          } else if (r.stage === 'instrument') {
            body('<div class="dbg-msg bad"><b>The debugger cannot follow this code' + (r.line ? ' (line ' + r.line + ')' : '') + '.</b> ' + esc(r.error) + '. The program itself is fine: Run and Submit work as usual.</div>');
          } else body('<div class="dbg-msg bad"><b>The debugger hit a problem of its own</b> (not your code). Run and Submit work as usual. Details:</div><pre class="cerr dbg-cerr">' + esc(String(r.error || '').slice(0, 1500)) + '</pre>');
          return;
        }
        ed.markErrors([]);
        dbg = r.dbg; tr = r.trace; lines = src.split('\n');
        if (!tr.n) { ed.readOnly(false); body('<div class="dbg-msg">The program ended before its first line ran.</div>'); return; }
        M = new D.Machine(dbg, tr);
        paintBps();
        var bps = ed.breakpoints(), first = 0;
        if (bps.length) { var hit = findNext(-1, function (j) { return isBp(j, bps); }); first = hit < 0 ? tr.n - 1 : hit; }
        go(first, true);
        // the same program without the debugger, on the same input: a different ending means undefined behaviour
        if (tr.end.kind !== 'limit') grader.run(r.wasm, [input], { tl: RUN_TL_MS }).then(function (rs) {
          if (my !== seq || !M) return;
          var p = rs[0], out = new TextDecoder().decode(tr.stdout), e = tr.end;
          if (p.kind === 'tle') return;
          // a crash loses what is still in stdio's buffer; the debugger flushes at every step and shows a little more
          var same = (p.kind === 'trap' && e.kind === 'trap' ? out.indexOf(p.out) === 0 : p.out === out) && p.kind === e.kind && (p.kind !== 'ok' || p.exit === e.exit);
          if (!same) { plain = p; plain.stackOnly = e.kind === 'trap' && /call stack/i.test(e.trap || '') && p.kind !== 'trap'; paint(); }
        });
      }).catch(function (err) {
        if (my !== seq) return;
        ed.readOnly(false);
        body('<div class="dbg-msg bad">' + esc(err.message) + '</div>');
      });
    }
    function stop(quiet) {
      if (!active) return;
      active = false; seq++; M = null;
      ed.readOnly(false); ed.debugShow(null); ed.markBps({});
      host.hidden = true;
      if (o.onClose && !quiet) o.onClose();
    }
    function body(h) { $b('#dbg-body').innerHTML = h; }
    function sub(t) { $b('#dbg-sub').textContent = t; }

    // ---- moving through the run
    function stmtAt(j) { return dbg.stmts[tr.sid[j]]; }
    function isBp(j, bps) { return tr.kind[j] === 0 && bps.indexOf(stmtAt(j).ln) >= 0; }
    function findNext(from, pred) { for (var j = from + 1; j < tr.n; j++) if (pred(j)) return j; return -1; }
    function paintBps() {
      if (!dbg) return;
      var has = {}, bad = {};
      dbg.stmts.forEach(function (s) { has[s.ln] = 1; });
      ed.breakpoints().forEach(function (n) { if (!has[n]) bad[n] = 1; });
      ed.markBps(bad);
    }
    function act(a) {
      if (!M) return;
      var d = tr.depth[k], j = -1;
      if (a === 'into') j = k + 1;
      else if (a === 'back') j = k - 1;
      else if (a === 'restart') j = 0;
      else if (a === 'over') j = findNext(k, function (x) { return tr.depth[x] <= d; });
      else if (a === 'out') j = findNext(k, function (x) { return tr.depth[x] < d; });   // the caller's next step, as in CLion
      else if (a === 'resume') { var bps = ed.breakpoints(); j = findNext(k, function (x) { return isBp(x, bps); }); if (j < 0) j = tr.n - 1; }
      else if (a === 'cursor') {
        var ln = ed.cursorLine();
        j = findNext(k, function (x) { return tr.kind[x] === 0 && stmtAt(x).ln === ln; });
        if (j < 0) { toast('From here, the program never reaches line ' + ln + '.'); return; }
      }
      if (j < 0) j = a === 'back' ? 0 : tr.n - 1;
      go(j);
    }
    function go(j, first) {
      if (!M) return;
      j = Math.max(0, Math.min(tr.n - 1, j));
      kPrev = first ? -1 : k; k = j; selF = -1;
      M.seek(k);
      paint();
    }

    // ---- words for what happens now
    function code(sp) {
      return sp.map(function (r) {
        if (r[0] === r[2]) return (lines[r[0] - 1] || '').slice(r[1], r[3]);
        var t = (lines[r[0] - 1] || '').slice(r[1]);
        for (var l = r[0] + 1; l < r[2]; l++) t += ' ' + (lines[l - 1] || '').trim();
        return t + ' ' + (lines[r[2] - 1] || '').slice(0, r[3]).trim();
      }).map(function (t) { return t.replace(/\s+/g, ' ').trim(); });
    }
    function fnOf(f) { return dbg.fns[f.fid] || { n: '?', ps: [] }; }
    function frameLabel(f) {
      var fn = fnOf(f), vals = fn.ps.map(function (vid) {
        var v = f.vars.filter(function (x) { return x.vid === vid; })[0];
        return v ? dbgShort(M.value(dbg.vars[vid].t, v.addr, v.size), 3) : '?';
      });
      return fn.n + '(' + vals.join(', ') + ')';
    }
    function retVal(fid, bytes) {   // a function's return value from its bytes ('' if none was recorded, null for void)
      var fn = dbg.fns[fid], rt = fn && dbg.types[fn.rt];
      if (!rt || rt.k === 'void') return null;
      if (!bytes) return '';
      if (rt.k === 'su' || rt.k === 'arr') return '{…}';
      var v = M.scalar(fn.rt, bytes);
      if (rt.k === 'ptr') { var t = M.target(v.n, rt.t); return t.kind === 'null' ? 'NULL' : '→ ' + t.label; }
      return v.s;
    }
    function retText(st) { var f = st.frames[st.frames.length - 1]; return f ? retVal(f.fid, st.ret) : null; }
    // "fact(3)": a call as it was called (its arguments at its first step, which the function may have changed since)
    function callLabel(call) {
      cache.lbl = cache.lbl || {};
      if (cache.lbl[call] == null) {
        var c = M.callTree() && M.byCall[call], keep = k, st = c && c.k0 >= 0 ? M.seek(c.k0) : null, f = st && st.frames[c.depth];
        cache.lbl[call] = f ? frameLabel(f) : '?';
        M.seek(keep);
      }
      return cache.lbl[call];
    }
    function leftHtml(st, row) {   // the call that has just returned to this step (CLion shows its return value too)
      if (!st.left) return '';
      var f = st.left.frame, rv = retVal(f.fid, st.left.ret), lbl = callLabel(f.call);
      if (row) return '<div class="dv-row ret"><span class="dv-n">' + esc(fnOf(f).n) + '()</span><span class="dv-val"><span class="dv-v">' + (rv === null ? 'finished' : 'returned ' + esc(rv || '?')) + '</span></span><span class="dv-t"></span></div>';
      return '<p class="dbg-say dbg-back"><span class="dbg-tag ret">↩ back</span><code>' + esc(lbl) + '</code> ' + (rv === null ? 'finished' : 'returned <b class="mono">' + esc(rv || '?') + '</b>') + '.</p>';
    }
    function endText() {
      var e = tr.end;
      if (e.kind === 'ok') return 'The program ended' + (e.exit ? ' with exit code ' + e.exit + ' (main should return 0).' : ': main returned 0.');
      if (e.kind === 'trap') return 'Runtime error here: ' + runtimeMsg(e.trap) + '. The program stopped on this line.';
      if (e.kind === 'ole') return 'The program printed more than 64 KB and was stopped.';
      if (e.kind === 'limit') return e.why === 'steps' ? 'The debugger followed the first ' + tr.maxSteps.toLocaleString('en-US') + ' steps and stopped there. An infinite loop? Step back to see what repeats, or try a smaller input.' : 'The program changes too much memory for the debugger to follow; it stopped here. Try a smaller input.';
      return 'The program stopped.';
    }
    function leakText(st) {
      if (tr.end.kind !== 'ok') return '';
      var n = 0, bytes = 0;
      st.heap.forEach(function (b) { if (!b.freed) { n++; bytes += b.size; } });
      return n ? ' <b>Memory leak:</b> ' + n + (n === 1 ? ' block' : ' blocks') + ' (' + bytes + ' bytes) from malloc ' + (n === 1 ? 'was' : 'were') + ' never freed.' : '';
    }
    function nowHtml(st) {
      var s = stmtAt(k), f = st.frames[st.frames.length - 1], fn = fnOf(f), c = code(s.sp), h;
      var inFn = st.frames.length > 1 || fn.n !== 'main' ? ' <span class="muted">in</span> <code>' + esc(frameLabel(f)) + '</code>' : '';
      if (tr.kind[k] === 1) {
        var rv = retText(st);
        if (s.k === 'end' && fn.n !== 'main' && rv !== null) h = '<span class="dbg-tag warn">no return</span><code>' + esc(fn.n) + '</code> reached its closing <code>}</code> without a <code>return</code>: the caller gets garbage.';
        else if (s.k === 'end') h = '<span class="dbg-tag">end</span><code>' + esc(fn.n) + '</code> reached its closing <code>}</code>' + (fn.n === 'main' ? ' and returns 0.' : ' and goes back to its caller.');
        else h = '<span class="dbg-tag ret">return</span><code>' + esc(frameLabel(f)) + '</code> returns' + (rv ? ' <b class="mono">' + esc(rv) + '</b>' : '') + '.';
      } else {
        var lead = { 'for': 'loop starts', 'next': 'next round', 'while': 'checks the condition', 'do': 'checks the condition', 'if': 'checks', 'switch': 'chooses a case', 'return': 'returns', 'decl': 'declares', 'jump': 'jumps' }[s.k];
        var what = (s.k === 'for' || s.k === 'next') && c.length > 1 ? '<code>' + esc(trunc1(c[0], 50)) + '</code> <span class="muted">then checks</span> <code>' + esc(trunc1(c[1], 50)) + '</code>' : '<code>' + esc(trunc1(c.join(' '), 90)) + '</code>';
        h = '<span class="dbg-tag">line ' + s.ln + '</span>' + (lead ? '<span class="muted">' + lead + ':</span> ' : '') + what + inFn;
      }
      h = (tr.kind[k] === 0 ? leftHtml(st) : '') + '<p class="dbg-say">' + h + '</p>';
      if (st.bad) h += '<div class="dbg-alert bad"><b>' + (st.bad.why === 'double' ? 'Double free.' : 'free() of a pointer malloc did not give.') + '</b> ' + (st.bad.why === 'double' ? 'This block was already freed; freeing it again is undefined behaviour.' : 'Only pointers that malloc, calloc or realloc returned may be freed.') + '</div>';
      if (k === tr.n - 1) h += '<div class="dbg-alert' + (tr.end.kind === 'ok' ? ' ok' : ' bad') + '">' + esc(endText()) + leakText(st) + '</div>';
      if (plain) h += plain.stackOnly ? '<div class="dbg-alert"><b>Note:</b> the recursion here goes deeper than the debugger can follow; without the debugger the program ' + (plain.kind === 'ok' ? 'finishes' : 'ends with ' + esc(runStatus(plain))) + '.</div>' :
        '<div class="dbg-alert warn"><b>Undefined behaviour?</b> Run without the debugger, the same program on the same input ' + (plain.kind === 'ok' && plain.out !== new TextDecoder().decode(tr.stdout) ? 'prints something different' : 'ends differently (' + esc(runStatus(plain)) + ')') + '. That usually means a variable used before it got a value, or an array used outside its bounds: look for <span class="dv-uninit">not set</span> values and indexes outside the array.</div>';
      return h;
    }

    // ---- painting one step
    function paint() {
      if (!M) return;
      if (M.st.left) callLabel(M.st.left.frame.call);   // may replay to the call's start and back: before st is taken
      var st = M.st, s = stmtAt(k), top = st.frames.length - 1, fi = selF >= 0 && selF <= top ? selF : top, f = st.frames[fi];
      sub('step ' + (k + 1).toLocaleString('en-US') + ' / ' + tr.n.toLocaleString('en-US') + (tr.end.kind === 'limit' ? '+' : ''));
      var wr = kPrev >= 0 && kPrev < k ? M.writesSince(kPrev) : [];
      body('<div class="dbg-ctl" role="toolbar" aria-label="Debugger controls">' + DBG_BTNS.map(function (b) {
        var dis = b[0] === 'back' || b[0] === 'restart' ? k === 0 : k >= tr.n - 1;
        return '<button class="dbg-btn' + (b[0] === 'over' ? ' main' : '') + (b[0] === 'restart' ? ' icon' : '') + '" type="button" data-act="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[1] + '"' + (dis ? ' disabled' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b[3] + '</svg><span>' + b[1] + '</span></button>';
      }).join('') + '</div>' +
        '<input type="range" class="dbg-range" id="dbg-range" min="0" max="' + (tr.n - 1) + '" value="' + k + '" aria-label="Step ' + (k + 1) + ' of ' + tr.n + '"' + (tr.n < 2 ? ' disabled' : '') + '>' +
        '<div class="dbg-now" aria-live="polite">' + nowHtml(st) + '</div>' +
        '<div class="seg dbg-tabs" role="tablist" aria-label="Debugger views">' + [['vars', 'Variables'], ['table', 'Trace table'], ['calls', 'Call tree']].map(function (t) {
          return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>';
        }).join('') + '</div><div class="dbg-pane" id="dbg-pane" role="tabpanel"></div>' + ioHtml());
      var pane = $b('#dbg-pane');
      pane.innerHTML = tab === 'table' ? tableHtml(st, f) : tab === 'calls' ? callsHtml(st) : varsHtml(st, wr, fi);
      wire(pane);
      // the editor: the current statement (or, for a caller's frame, the line it is waiting on) and values at line ends
      var shown = fi === top ? s : dbg.stmts[f.sid];
      ed.debugShow({ line: shown.ln, spans: shown.sp, kind: fi === top ? 'cur' : 'frame', inline: inlineVals(f, fi + 1) });
      $$('[data-act]', host).forEach(function (b) { b.addEventListener('click', function () { lastAct = b.dataset.act; act(b.dataset.act); }); });
      $$('[data-tab]', host).forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.tab; paint(); var t = $('[data-tab="' + tab + '"]', host); if (t) t.focus(); }); });
      var range = $b('#dbg-range');
      range.addEventListener('input', function () { go(+range.value); var r2 = $b('#dbg-range'); if (r2) r2.focus(); });
      if (lastAct) { var again = $('[data-act="' + lastAct + '"]', host); if (again && !again.disabled) again.focus(); lastAct = ''; }
    }
    function wire(pane) {
      $$('[data-frame]', pane).forEach(function (b) { b.addEventListener('click', function () { selF = +b.dataset.frame; paint(); var t = $('[data-frame="' + selF + '"]', host); if (t) t.focus(); }); });
      $$('[data-go]', pane).forEach(function (b) {
        b.addEventListener('click', function () { go(+b.dataset.go); });
        if (b.tagName === 'TR') b.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(+b.dataset.go); });
      });
      $$('[data-more]', pane).forEach(function (b) { b.addEventListener('click', function () { cache['more' + b.dataset.more] = true; paint(); }); });
      // a pointer lights up what it points to
      $$('[data-p]', pane).forEach(function (p) {
        function hit(on) {
          var a = +p.dataset.p, best = null;
          $$('[data-a]', pane).forEach(function (x) { var xa = +x.dataset.a, xz = +x.dataset.z; if (a >= xa && a < xa + xz && (!best || xz <= +best.dataset.z)) best = x; });
          if (best) best.classList.toggle('dv-hit', on);
        }
        p.addEventListener('mouseenter', function () { hit(true); });
        p.addEventListener('mouseleave', function () { hit(false); });
      });
    }
    function ioHtml() {
      var dec = new TextDecoder(), out = dec.decode(tr.stdout.subarray(0, tr.out[k])), inb = new TextEncoder().encode(input), used = Math.min(tr.inp[k], inb.length);
      var h = '<div class="dbg-io"><div class="io"><span class="io-lbl">Output so far</span><pre class="dbg-out">' + (out ? esc(out) : '<span class="muted">(nothing printed yet)</span>') + '</pre></div>';
      if (exp != null) h += '<div class="io"><span class="io-lbl">Expected output</span><pre class="dbg-out">' + (exp ? esc(exp) : '<span class="muted">(nothing)</span>') + '</pre></div>';
      if (inb.length) h += '<div class="io dbg-inp"><span class="io-lbl">Input · <span class="dbg-used">already read</span></span><pre class="dbg-out"><span class="dbg-used">' + esc(dec.decode(inb.subarray(0, used))) + '</span><i class="dbg-caret" aria-hidden="true"></i>' + esc(dec.decode(inb.subarray(used))) + '</pre></div>';
      return h + '</div>';
    }

    // ---- values: stack frames (newest on top), globals, the heap
    function changed(wr, a, z) { for (var i = 0; i < wr.length; i++) if (wr[i][0] < a + z && a < wr[i][0] + wr[i][1]) return true; return false; }
    function ptrMarks(st) {   // address -> the names of the pointers that point there
      var out = {}, top = st.frames.length - 1;
      function add(name, v) {
        var info = dbg.vars[v.vid], t = dbg.types[info.t];
        if (!t || t.k !== 'ptr' || !v.init) return;
        var val = M.value(info.t, v.addr, v.size);
        if (val.k === 'ptr' && val.p) (out[val.p] = out[val.p] || []).push(name);
      }
      st.frames.forEach(function (fr, i) { M.visible(fr).forEach(function (v) { add(dbg.vars[v.vid].n + (i === top ? '' : ' (' + fnOf(fr).n + ')'), v); }); });
      st.globals.forEach(function (v) { if (dbg.vars[v.vid].k === 'g') add(dbg.vars[v.vid].n, v); });
      return out;
    }
    function idxMarks(f) {   // arr[i] in the code: the cell i names now, in the selected call
      var out = [];
      if (!f) return out;
      var by = {};
      M.visible(f).forEach(function (v) { by[v.vid] = v; });
      (dbg.idx || []).forEach(function (p) {
        var a = by[p[0]], iv = by[p[1]];
        if (!a || !iv || !iv.init) return;
        var at = dbg.types[dbg.vars[p[0]].t], n = M.value(dbg.vars[p[1]].t, iv.addr, iv.size);
        if (!at || n.k !== 'scalar' || typeof n.n !== 'number') return;
        var ez = D.typeSize(dbg, at.t) || 1, base;
        if (at.k === 'arr') base = a.addr;
        else { if (!a.init) return; var pv = M.value(dbg.vars[p[0]].t, a.addr, a.size); if (pv.k !== 'ptr' || !pv.p) return; base = pv.p; }
        out.push({ n: dbg.vars[p[1]].n, a: base + n.n * ez, arr: at.k === 'arr' ? a.addr : -1, i: n.n, an: dbg.vars[p[0]].n });
      });
      return out;
    }
    function elemSize(v) { var t = dbg.types[v.t]; return Math.max(1, (t && D.typeSize(dbg, t.t)) || 1); }
    function cellsHtml(v, ctx) {
      var ez = elemSize(v), el0 = v.els[0], all = cache['morearr' + v.a];
      if (el0 && el0.k === 'arr' && el0.els.length && el0.els.every(function (x) { return x.k === 'scalar' || x.k === 'ptr'; })) return matHtml(v, ctx);
      var upto = v.els.length;
      if (v.str != null && v.strEnd >= 0 && !all) upto = Math.min(upto, v.strEnd + 1);
      upto = Math.min(upto, all ? 400 : 64);
      var h = (v.str != null ? '<div class="dv-str mono">"' + esc(v.str) + '"' + (v.strEnd < 0 ? ' <span class="dv-warn">no \'\\0\' at the end</span>' : '') + '</div>' : '') + '<div class="dv-arr' + (v.str != null ? ' chars' : '') + '">';
      for (var i = 0; i < upto; i++) {
        var e = v.els[i], a = v.a + i * ez;
        var under = (ctx.marks[a] || []).concat(ctx.idx.filter(function (m) { return m.a === a; }).map(function (m) { return m.n; }));
        var inner = e.k === 'arr' || e.k === 'su' ? '<span class="dv-nest">' + esc(dbgShort(e, 4)) + '</span>' : esc(e.k === 'ptr' ? dbgShort(e) : e.s);
        h += '<div class="dv-cell' + (changed(ctx.wr, a, ez) ? ' chg' : '') + (v.strEnd === i ? ' nul' : '') + (under.length ? ' at' : '') + '" data-a="' + a + '" data-z="' + ez + '"><i>' + i + '</i><b>' + inner + '</b>' + (under.length ? '<em>' + esc(under.join(', ')) + '</em>' : '') + '</div>';
      }
      var rest = v.n - upto;
      if (rest > 0) h += '<button type="button" class="dv-cell more" data-more="arr' + v.a + '" title="Show more cells"><i>…</i><b>' + rest + ' more</b></button>';
      // an index past either end of a real array (the classic off-by-one), drawn where it would land
      ctx.idx.forEach(function (m) {
        if (m.arr !== v.a || (m.i >= 0 && m.i < v.n)) return;
        h += '<div class="dv-cell oob" title="' + esc(m.n + ' = ' + m.i + ' is outside ' + m.an + ' (indexes 0 to ' + (v.n - 1) + ')') + '"><i>' + m.i + '</i><b>?</b><em>' + esc(m.n) + '</em></div>';
      });
      return h + '</div>';
    }
    function matHtml(v, ctx) {   // int mat[N][M]: rows and columns, as on the board
      var rows = v.els.slice(0, 24), cols = Math.min(v.els[0].els.length, 24), ez = elemSize(v.els[0]);
      var h = '<div class="table-scroll"><table class="dv-mat"><thead><tr><th></th>';
      for (var c = 0; c < cols; c++) h += '<th>' + c + '</th>';
      h += '</tr></thead><tbody>';
      rows.forEach(function (r, i) {
        h += '<tr><th>' + i + '</th>';
        for (var c2 = 0; c2 < cols; c2++) {
          var e = r.els[c2], a = r.a + c2 * ez, at = ctx.marks[a] || [];
          h += '<td class="' + (changed(ctx.wr, a, ez) ? 'chg' : '') + (at.length ? ' at' : '') + '" data-a="' + a + '" data-z="' + ez + '"' + (at.length ? ' title="' + esc(at.join(', ')) + ' points here"' : '') + '>' + esc(e ? dbgShort(e, 2) : '') + '</td>';
        }
        h += '</tr>';
      });
      h += '</tbody></table></div>';
      if (v.n > 24 || v.els[0].n > 24) h += '<p class="dv-note">Showing the first 24 rows and columns.</p>';
      return h;
    }
    function chainHtml(v, ctx) {   // a linked list, drawn as in class: [3|•]→[7|•]→NULL
      var t = dbg.types[v.t], pt = t && dbg.types[t.t];
      if (!pt || pt.k !== 'su' || !pt.f || !pt.tag) return '';
      var link = pt.f.filter(function (f) { var ft = dbg.types[f[1]]; return ft && ft.k === 'ptr' && dbg.types[ft.t] && dbg.types[ft.t].k === 'su' && dbg.types[ft.t].tag === pt.tag; })[0];
      if (!link) return '';
      var h = '', p = v.p, seen = {}, n = 0;
      while (p && n < 16 && !seen[p]) {
        seen[p] = 1;
        var w = M.where(p);
        if (w.kind !== 'heap' && w.kind !== 'stack' && w.kind !== 'global' && w.kind !== 'freed') break;
        var node = M.value(t.t, p, pt.z);
        if (node.k !== 'su') break;
        var label = node.kids.filter(function (f) { return f.n !== link[0]; }).map(function (f) { return dbgShort(f.v, 2); }).join(' ');
        h += '<span class="dv-node' + (w.kind === 'freed' ? ' freed' : '') + (changed(ctx.wr, p, pt.z) ? ' chg' : '') + '" data-a="' + p + '" data-z="' + Math.max(1, pt.z) + '" title="' + esc(w.kind === 'freed' ? 'freed: this node was already given back with free()' : M.target(p, t.t).label) + '"><b>' + esc(trunc1(label || '·', 24)) + '</b><i></i></span><span class="dv-arrow" aria-hidden="true">→</span>';
        var nx = node.kids.filter(function (f) { return f.n === link[0]; })[0];
        p = nx && nx.v.k === 'ptr' ? nx.v.p : 0; n++;
      }
      h += !p ? '<span class="dv-end">NULL</span>' : seen[p] ? '<span class="dv-end bad">↺ back to an earlier node (a cycle)</span>' : '<span class="dv-end">…</span>';
      return '<div class="dv-chain">' + h + '</div>';
    }
    function ptrHtml(v, st, ctx, depth) {
      var to = v.to, cls = to.kind === 'freed' || to.kind === 'dead' ? ' bad' : to.kind === 'none' ? ' odd' : '';
      var lbl = to.kind === 'null' ? 'NULL' : to.kind === 'freed' ? '→ ' + to.label + ' (freed: dangling pointer)' : to.kind === 'dead' ? '→ ' + to.label + ' of ' + to.fn + '() (that call returned: dangling pointer)' :
        to.kind === 'none' ? v.s + ' (points to no variable)' : '→ ' + to.label + (to.kind === 'stack' && to.frame !== st.frames.length - 1 ? ' (in ' + to.fn + ')' : '');
      var h = '<span class="dv-ptr' + cls + '"' + (v.p && to.kind !== 'none' ? ' data-p="' + v.p + '"' : '') + ' title="address ' + esc(v.s) + '">' + esc(lbl) + '</span>';
      if (depth === 0 && v.p) h += chainHtml(v, ctx) || pointee(v, st, ctx);
      return h;
    }
    // under a pointer parameter: the caller's array it walks (an int a[] parameter is a pointer)
    function pointee(v, st, ctx) {
      var w = M.where(v.p), t = dbg.types[v.t];
      if (w.kind !== 'stack' && w.kind !== 'global') return '';
      if (w.kind === 'stack' && st.frames[w.frame] === ctx.frame) return '';   // the array is right above, in the same call
      var info = dbg.vars[w.v.vid], rt = dbg.types[info.t];
      if (!rt || rt.k !== 'arr' || D.typeSize(dbg, rt.t) !== D.typeSize(dbg, t.t)) return '';
      return '<div class="dv-under"><span class="dv-note">' + esc(info.n) + (w.kind === 'stack' ? ' in ' + (dbg.fns[st.frames[w.frame].fid] || {}).n + '()' : '') + ':</span>' + cellsHtml(M.value(info.t, w.v.addr, w.v.size), ctx) + '</div>';
    }
    function valHtml(v, st, ctx, depth) {
      if (v.k === 'arr') return cellsHtml(v, ctx);
      if (v.k === 'su') {
        if (depth > 2) return '<span class="dv-v">' + esc(dbgShort(v)) + '</span>';
        return '<div class="dv-fields">' + v.kids.map(function (kd) {
          var z = kd.v.k === 'arr' ? kd.v.n * elemSize(kd.v) : D.typeSize(dbg, kd.v.t) || 1;
          return '<div class="dv-row' + (changed(ctx.wr, kd.v.a, z) ? ' chg' : '') + '" data-a="' + kd.v.a + '" data-z="' + Math.max(1, z) + '"><span class="dv-n">.' + esc(kd.n || '(unnamed)') + '</span><span class="dv-val">' + valHtml(kd.v, st, ctx, depth + 1) + '</span></div>';
        }).join('') + '</div>';
      }
      if (v.k === 'ptr') return ptrHtml(v, st, ctx, depth);
      return '<span class="dv-v">' + esc(v.s) + '</span>' + (v.ch && typeof v.n === 'number' ? '<span class="dv-aux" title="its ASCII code">' + v.n + '</span>' : '');
    }
    function varRow(v, st, ctx) {
      var info = dbg.vars[v.vid], t = dbg.types[info.t], val = M.value(info.t, v.addr, v.size), z = Math.max(1, v.size);
      var uninit = !v.init && val.k !== 'arr' && val.k !== 'su';
      return '<div class="dv-row' + (changed(ctx.wr, v.addr, z) ? ' chg' : '') + '" data-a="' + v.addr + '" data-z="' + z + '"><span class="dv-n" title="' + esc((t ? t.n : '?') + ' ' + info.n) + '">' + esc(info.n) + (info.k === 's' ? '<small>static</small>' : '') + '</span>' +
        '<span class="dv-val">' + (uninit ? '<span class="dv-uninit" title="C gives a local variable no starting value: until the code assigns one, it holds whatever was in that memory (garbage).">not set</span><span class="dv-aux" title="the garbage in it now">' + esc(dbgShort(val)) + '</span>' : valHtml(val, st, ctx, 0)) + '</span>' +
        '<span class="dv-t">' + esc(t ? t.n : '') + '</span></div>';
    }
    function varsHtml(st, wr, fi) {
      var top = st.frames.length - 1, marks = ptrMarks(st), idx = idxMarks(st.frames[fi]), h = '<div class="dv-stack">';
      var order = st.frames.map(function (f, i) { return i; }).reverse();
      if (order.length > 6 && !cache.more1) order = order.slice(0, 4).concat(['gap'], order.slice(-1));
      order.forEach(function (i) {
        if (i === 'gap') { h += '<button class="dv-gap" type="button" data-more="1">' + (st.frames.length - 5) + ' more calls in between: show them</button>'; return; }
        var f = st.frames[i], s = dbg.stmts[f.sid], vars = M.visible(f), ctx = { wr: wr, marks: marks, idx: i === fi ? idx : [], frame: f };
        h += '<div class="dv-frame' + (i === top ? ' top' : '') + (i === fi ? ' sel' : '') + '"><button class="dv-fh" type="button" data-frame="' + i + '" aria-pressed="' + (i === fi) + '" title="' + (i === top ? 'The running call' : 'Show the line this call is waiting on') + '"><b>' + esc(frameLabel(f)) + '</b><span>' + (i === top ? 'line ' : 'waiting on line ') + (s ? s.ln : '?') + '</span></button>';
        if (i === top && tr.kind[k] === 1) { var rv = retText(st); if (rv) h += '<div class="dv-row ret"><span class="dv-n">returns</span><span class="dv-val"><span class="dv-v">' + esc(rv) + '</span></span><span class="dv-t"></span></div>'; }
        else if (i === top) h += leftHtml(st, true);
        h += vars.length ? vars.map(function (v) { return varRow(v, st, ctx); }).join('') : '<p class="dv-empty">No variables yet.</p>';
        h += '</div>';
      });
      h += '</div>';
      var gl = st.globals.filter(function (v) { return dbg.vars[v.vid].k === 'g'; });
      if (gl.length) h += '<div class="dv-frame glob"><div class="dv-fh"><b>Global variables</b></div>' + gl.map(function (v) { return varRow(v, st, { wr: wr, marks: marks, idx: [], frame: null }); }).join('') + '</div>';
      return h + heapHtml(st, wr, marks, idx);
    }
    function heapHtml(st, wr, marks, idx) {
      var ht = M.heapTypes(), reach = M.heapReach(), blocks = [];
      st.heap.forEach(function (b) { if (!b.freed || reach[b.id]) blocks.push(b); });
      if (!blocks.length) return '';
      blocks.sort(function (a, b) { return a.id - b.id; });
      var lim = cache.more2 ? 400 : 30, h = '<div class="dv-heap"><div class="dv-hh"><b>Heap</b><span>memory from malloc, alive until free</span></div>';
      blocks.slice(0, lim).forEach(function (b) {
        var ti = ht[b.id], t = ti != null ? dbg.types[ti] : null, born = b.k0 >= 0 ? stmtAt(b.k0 > 0 ? b.k0 - 1 : 0) : null;
        var note = b.freed ? '<span class="dbg-tag bad" title="A pointer still points here: using it is a bug">freed</span>' : !reach[b.id] && !reach.partial ? '<span class="dbg-tag warn" title="No pointer leads to this block any more, so it can never be freed">leaked</span>' : '';
        h += '<div class="dv-block' + (b.freed ? ' freed' : '') + (changed(wr, b.addr, b.size) ? ' chg' : '') + '" data-a="' + b.addr + '" data-z="' + Math.max(1, b.size) + '"><div class="dv-bh"><b>#' + b.id + '</b><span>' + esc(t ? t.n : b.size + ' bytes') + (t ? ' · ' + b.size + ' bytes' : '') + (born ? ' · malloc on line ' + born.ln : '') + '</span>' + note + '</div>';
        if (ti != null && !b.freed) h += '<div class="dv-bv">' + valHtml(M.value(ti, b.addr, b.size), st, { wr: wr, marks: marks, idx: idx, frame: null }, 1) + '</div>';
        h += '</div>';
      });
      if (blocks.length > lim) h += '<button class="dv-gap" type="button" data-more="2">' + (blocks.length - lim) + ' more blocks: show them</button>';
      return h + '</div>';
    }
    function inlineVals(f, d) {   // CLion's inline values: at the end of each line this call already ran
      var out = {}, by = {}, ran = {};
      M.visible(f).forEach(function (v) { by[dbg.vars[v.vid].n] = v; });
      for (var j = Math.min(k, f.k); j >= 0 && j > k - 5000; j--) { if (tr.depth[j] < d) break; if (tr.depth[j] === d) ran[stmtAt(j).ln] = 1; }
      Object.keys(ran).forEach(function (ln) {
        var ids = (dbg.lines[ln] || []).filter(function (n) { return by[n]; }).slice(0, 4);
        if (!ids.length) return;
        out[ln] = ids.map(function (n) {
          var v = by[n], info = dbg.vars[v.vid], tk = dbg.types[info.t].k;
          return n + ': ' + (v.init || tk === 'arr' || tk === 'su' ? trunc1(dbgShort(M.value(info.t, v.addr, v.size), 4), 40) : 'not set');
        }).join('   ');
      });
      return out;
    }

    // ---- trace table (טבלת מעקב): every line the selected call ran so far, with the values after it
    function tableHtml(st, f) {
      var d = st.frames.indexOf(f) + 1, kEnd = f.k, key = 'tbl' + f.call + ':' + kEnd;
      if (!cache[key]) {
        var k0 = kEnd, steps = [], cols = [], seen = {}, snaps = [], keep = k;
        for (var j = kEnd; j >= 0 && tr.depth[j] >= d; j--) if (tr.depth[j] === d) k0 = j;
        for (j = k0; j <= kEnd; j++) if (tr.depth[j] === d) steps.push(j);
        var cut = steps.length > 250;
        if (cut) steps = steps.slice(-250);
        // the values after a step are those at this call's next step (or now, for the last row)
        steps.forEach(function (j2, i) {
          var at = i + 1 < steps.length ? steps[i + 1] : keep, ret = tr.kind[j2] === 1 ? retAt(j2) : null, s2 = M.seek(at), fr = s2.frames[d - 1], vals = {};
          if (fr && fr.call === f.call) M.visible(fr).forEach(function (v) {
            var info = dbg.vars[v.vid], tk = dbg.types[info.t].k;
            if (!seen[info.n]) { seen[info.n] = 1; cols.push(info.n); }
            vals[info.n] = v.init || tk === 'arr' || tk === 'su' ? trunc1(dbgShort(M.value(info.t, v.addr, v.size), 5), 36) : '?';
          });
          snaps.push({ j: j2, vals: vals, o0: tr.out[j2], o1: tr.out[at], ret: ret });
        });
        M.seek(keep);
        cache[key] = { snaps: snaps, cols: cols, cut: cut };
      }
      var T = cache[key], dec = new TextDecoder();
      if (!T.snaps.length) return '<p class="dv-empty">Nothing ran in this call yet.</p>';
      var h = '<p class="dv-note"><b>Trace table</b> · <span lang="he" dir="rtl">טבלת מעקב</span>: each line <code>' + esc(fnOf(f).n) + '</code> ran in this call, with the values <b>after</b> it ran. Bold: changed on that line. Click a row to go back to it.</p>' +
        (T.cut ? '<p class="dv-note">Only the last 250 rows are shown.</p>' : '') +
        '<div class="table-scroll dbg-tbl"><table><thead><tr><th>Line</th><th>Code</th>' + T.cols.map(function (c) { return '<th class="mono">' + esc(c) + '</th>'; }).join('') + '<th>Printed</th></tr></thead><tbody>';
      T.snaps.forEach(function (r, i) {
        var s = stmtAt(r.j), prev = i ? T.snaps[i - 1].vals : null, c = tr.kind[r.j] === 1 ? (s.k === 'end' ? '}' : 'return' + (r.ret ? ' ' + r.ret : '')) : code(s.sp).join(' ; ');
        h += '<tr data-go="' + r.j + '"' + (r.j === k ? ' class="cur"' : '') + ' tabindex="0"><td class="tnum">' + s.ln + '</td><td class="mono dbg-code">' + esc(trunc1(c, 44)) + '</td>' + T.cols.map(function (col) {
          var v = r.vals[col];
          return '<td class="mono' + (v !== undefined && prev && prev[col] !== undefined && v !== prev[col] ? ' chg' : '') + '">' + (v === undefined ? '' : esc(v)) + '</td>';
        }).join('') + '<td class="mono">' + esc(dec.decode(tr.stdout.subarray(r.o0, Math.max(r.o0, r.o1))).replace(/\n/g, '⏎')) + '</td></tr>';
      });
      return h + '</tbody></table></div>';
    }
    function retAt(j) { return retText(M.seek(j)); }

    // ---- call tree (עץ קריאות): every call so far, with its arguments and what it returned
    function callInfo() {
      if (cache.calls) return cache.calls;
      var calls = M.callTree(), info = {}, need = [], keep = k;
      calls.forEach(function (c, i) { if (i >= 3000 || c.k0 < 0) return; need.push([c.k0, c, 0]); if (c.k1 >= 0) need.push([c.k1, c, 1]); });
      need.sort(function (a, b) { return a[0] - b[0] || a[2] - b[2]; });
      need.forEach(function (x) {
        var st = M.seek(x[0]), c = x[1], it = info[c.call] = info[c.call] || {};
        if (!x[2]) { var f = st.frames[c.depth]; it.label = f ? frameLabel(f) : '?'; } else it.ret = retText(st);
      });
      M.seek(keep);
      return (cache.calls = { list: calls, info: info });
    }
    function callsHtml(st) {
      var C = callInfo(), live = {}, n = 0, cut = false, cur = st.frames.length ? st.frames[st.frames.length - 1].call : 0, byCall = {};
      st.frames.forEach(function (f) { live[f.call] = 1; });
      C.list.forEach(function (c) { byCall[c.call] = c; });
      function node(c) {
        if (c.k0 < 0 || c.k0 > k) return '';
        if (++n > 400) { cut = true; return ''; }
        var it = C.info[c.call] || {}, done = c.k1 >= 0 && c.k1 <= k && !live[c.call];
        var kids = c.kids.map(node).join('');
        return '<li><button type="button" class="dv-call' + (live[c.call] ? ' live' : '') + (c.call === cur ? ' cur' : '') + '" data-go="' + c.k0 + '" title="Go to the start of this call"><code>' + esc(it.label || '…') + '</code>' +
          (done && it.ret != null ? '<span class="dv-ret">' + (/^→/.test(it.ret) ? '' : '→ ') + esc(it.ret === '' ? '?' : it.ret) + '</span>' : live[c.call] ? '<span class="dv-run">' + (c.call === cur ? 'running' : 'waiting') + '</span>' : '') + '</button>' + (kids ? '<ul>' + kids + '</ul>' : '') + '</li>';
      }
      var rec = C.list.some(function (c) { var p = byCall[c.parent]; return p && p.fid === c.fid; });
      return '<p class="dv-note"><b>Call tree</b> · <span lang="he" dir="rtl">עץ קריאות</span>: each call with its arguments and what it returned' + (rec ? ' (for recursion, this is the recursion tree)' : '') + '. Click a call to go to its start.</p>' +
        '<ul class="dv-tree">' + C.list.filter(function (c) { return c.depth === 0; }).map(node).join('') + '</ul>' + (cut ? '<p class="dv-note">Only the first 400 calls are drawn.</p>' : '');
    }

    // ---- CLion's keys, while this debugger is open
    function onKey(e) {
      if (!active) return;
      var key = (e.ctrlKey || e.metaKey ? 'Ctrl+' : '') + (e.altKey ? 'Alt+' : '') + (e.shiftKey ? 'Shift+' : '') + e.key;
      var map = { 'F7': 'into', 'F8': 'over', 'Shift+F8': 'out', 'F9': 'resume', 'Shift+F7': 'back', 'Alt+F9': 'cursor' };
      // Easy keys (no Fn row needed): Space / Enter / → step over, ↓ step into, ↑ step out, ← step back,
      // R resume, C run-to-cursor, Esc stop. Skipped while typing in a real text field (e.g. an input box)
      // so those keys keep typing/moving there; the read-only code editor passes them through to step.
      var t = e.target, tag = t && t.tagName;
      var typing = tag === 'INPUT' || (t && t.isContentEditable) || (tag === 'TEXTAREA' && !(t.closest && t.closest('.CodeMirror')));
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !typing) {
        if (e.key === 'Escape') { e.preventDefault(); return stop(); }
        var easy = { ' ': 'over', 'Spacebar': 'over', 'Enter': 'over', 'ArrowRight': 'over', 'ArrowDown': 'into', 'ArrowUp': 'out', 'ArrowLeft': 'back', 'r': 'resume', 'R': 'resume', 'c': 'cursor', 'C': 'cursor' };
        if (easy[e.key] && M) { e.preventDefault(); return act(easy[e.key]); }
      }
      if (key === 'Ctrl+F2') { e.preventDefault(); stop(); }
      else if (key === 'Ctrl+F8') { e.preventDefault(); ed.toggleBp(ed.cursorLine()); }
      else if (map[key] && M) { e.preventDefault(); act(map[key]); }
    }
    document.addEventListener('keydown', onKey);
    return {
      start: function (n) { if (typeof n === 'number') curInput = n; start(); },
      stop: function () { stop(); },
      active: function () { return active; },
      bpChanged: function () { if (active) paintBps(); },
      destroy: function () { stop(true); document.removeEventListener('keydown', onKey); }
    };
  }

  // ---------------------------------------------------------------- layout shell
  var view = null, cleanup = [];
  function onCleanup(fn) { cleanup.push(fn); }
  function markNav(navKey) { $$('.nav a').forEach(function (a) { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function setView(html, navKey) {
    cleanup.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); cleanup = [];
    view = $('#view');
    view.innerHTML = html;
    markNav(navKey);
    window.scrollTo(0, 0);
    highlightIn(view);
    mountVizIn(view);
    refreshDl();
    return view;
  }
  function pips(n, max) { max = max || 4; var s = '<span class="pips" title="Level ' + n + ' of ' + max + '">'; for (var i = 1; i <= max; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return s + '</span>'; }
  // Levels per track (docs/LEVELS.md, docs/TRACKS.md): for exams, 3 is calibrated to the real papers, 1-2 lead up to
  // it, 4 goes past it; interviews use LeetCode's Easy / Medium / Hard.
  // Where a newcomer starts: the first warm-up.
  var FIRST_EXAM = 'e27';

  // ---- saved work and exam versions
  // Tony, 9 Dec 2026: after the Bagrut questions were renumbered, a session saved for the old b017 (two questions)
  // opened the new b017 (one) and the page failed ("Cannot read properties of undefined"); "make sure it doesn't happen
  // again with any question". Saved work (a session, its drafts, a finished attempt) is applied only to the exam it was
  // made for: it carries the exam's fingerprint, and work saved before the fingerprint must line up with the exam.
  // The fingerprint changes when a question is replaced (another number, kind, title or number of parts), not when its
  // tests are rebuilt, and it reads the same from an exam file and from the exam's entry in the index.
  function examSig(ex) {
    var s = ((ex && ex.questions) || []).map(function (q) { var p = q.parts; return q.n + ':' + (q.kind === 'choice' ? 'choice' : 'code') + ':' + (q.title_en || '') + ':' + (Array.isArray(p) ? p.length : p || 0); }).join('|'), h = 5381;
    for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  var KNOWN = {};   // exam id -> the exam as the site has it now (its index entry, then its file once loaded)
  function partCount(q) { return Array.isArray(q.parts) ? q.parts.length : q.parts || 0; }
  // Code saved for a Bagrut question names the question's method; code that never names it was written for another one.
  function csMethod(q) { var m = /(\w+)\s*\(/.exec((q && q.signature) || ''); return m ? m[1] : ''; }
  function codeFits(code, q) { var m = isCs(q) && csMethod(q); return !m || new RegExp('\\b' + m + '\\b').test(String(code || '')); }
  function attemptFits(a, ex) {
    if (a.sig) return a.sig === examSig(ex);
    return a.q.every(function (r) {
      var q = ex.questions[r.n - 1];
      if (!q || (r.kind === 'choice') !== isChoice(q)) return false;
      return r.kind === 'choice' ? Array.isArray(r.answers) && r.answers.length === partCount(q) : codeFits(r.code, q);
    });
  }
  function sessionFits(s, ex) {
    if (s.sig) return s.sig === examSig(ex);
    if (!(s.cur >= 1 && s.cur <= ex.questions.length)) return false;
    var ok = true;
    Object.keys(s.subs || {}).concat(Object.keys(s.answers || {})).forEach(function (k) {
      var q = ex.questions[k - 1], subs = (s.subs || {})[k] || [], ans = (s.answers || {})[k];
      if (!q) { if (subs.length || (ans && ans.length)) ok = false; return; }
      if (isChoice(q) ? subs.length : ans && ans.length) ok = false;
      else if (!isChoice(q) && !subs.every(function (x) { return codeFits(x.code, q); })) ok = false;
      else if (isChoice(q) && ans && ans.length > partCount(q)) ok = false;
    });
    ex.questions.forEach(function (q) { var d = store.get(draftKey(ex.id, q.n), null); if (!isChoice(q) && typeof d === 'string' && d.trim() && !codeFits(d, q)) ok = false; });
    return ok;
  }

  // Finished attempts. If the browser refuses to store one (quota), it stays here so the results page still opens.
  var unsavedAttempts = [];
  function validAttempt(a) {
    return a && typeof a === 'object' && new RegExp('^' + EXAM_RE + '$').test(a.exam) && isFinite(a.id) && isFinite(a.total) && isFinite(a.finishedAt) && Array.isArray(a.q) && a.q.length >= 1 && a.q.length <= 20 &&
      a.q.every(function (r) { return r && isFinite(r.score) && isFinite(r.n) && r.n >= 1 && r.n <= a.q.length; });
  }
  function allAttempts() {
    var saved = store.get('attempts', []), ids = {};
    saved = Array.isArray(saved) ? saved.filter(validAttempt) : [];
    saved.forEach(function (a) { ids[a.id] = 1; });
    return saved.concat(unsavedAttempts.filter(function (a) { return !ids[a.id]; }));
  }
  // Attempts at an earlier version of an exam stay in History but do not count for the exam as it is now.
  function attemptsFor(id) { return allAttempts().filter(function (a) { return a.exam === id && (!KNOWN[id] || attemptFits(a, KNOWN[id])); }); }
  function bestFor(id) { var b = progBest(id); attemptsFor(id).forEach(function (a) { if (b === null || a.total > b) b = a.total; }); return b; }

  // ---- progress: best score per exam and how much was practised each day (aloo.progress)
  // Attempts are capped at 60, so what was solved would be forgotten; this keeps one line per exam and per day, and is
  // what an account syncs (best and days only, never code). A best counts for the exam as it is now: it carries examSig.
  var PROG_DAYS = 400, progCache = null;
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function progTrim(p) { var keys = Object.keys(p.days).sort(); while (keys.length > PROG_DAYS) delete p.days[keys.shift()]; return p; }
  // Merge two progress records: per exam the best for the newer version (else the higher score); per day the larger count.
  function progMerge(a, b) {
    var out = { v: 1, best: {}, days: {} }, idRe = new RegExp('^' + EXAM_RE + '$');
    [a, b].forEach(function (p) {
      if (!p || typeof p !== 'object') return;
      var best = p.best && typeof p.best === 'object' ? p.best : {}, days = p.days && typeof p.days === 'object' ? p.days : {};
      Object.keys(best).forEach(function (id) {
        var x = best[id];
        if (!idRe.test(id) || !x || typeof x !== 'object' || !isFinite(x.s)) return;
        x = { s: round1(Math.max(0, Math.min(100, +x.s))), sig: String(x.sig || '').slice(0, 20), t: isFinite(x.t) ? +x.t : 0 };
        var y = out.best[id];
        if (!y || (y.sig !== x.sig ? x.t > y.t : x.s > y.s)) out.best[id] = y && y.sig === x.sig ? { s: x.s, sig: x.sig, t: Math.max(x.t, y.t) } : x;
      });
      Object.keys(days).forEach(function (k) {
        if (/^\d{4}-\d\d-\d\d$/.test(k) && isFinite(days[k]) && days[k] > 0) out.days[k] = Math.max(out.days[k] || 0, Math.min(9999, Math.floor(+days[k])));
      });
      // Complexity drill: best score (%), number of completed runs, last played. Keep the better of the two copies.
      var c = p.cx;
      if (c && typeof c === 'object') {
        var bestPct = isFinite(c.bestPct) ? Math.max(0, Math.min(100, +c.bestPct)) : 0;
        var runs = isFinite(c.runs) ? Math.max(0, Math.min(1e6, Math.floor(+c.runs))) : 0;
        var ct = isFinite(c.t) ? +c.t : 0, y = out.cx;
        out.cx = y ? { bestPct: round1(Math.max(y.bestPct, bestPct)), runs: Math.max(y.runs, runs), t: Math.max(y.t, ct) } : { bestPct: round1(bestPct), runs: runs, t: ct };
      }
    });
    return progTrim(out);
  }
  function progGet() { return progCache || (progCache = progMerge(store.get('progress', null), null)); }
  function progSave(p) { progCache = null; store.set('progress', p); }
  // Once: progress from the attempts saved before it existed.
  function progMigrate() {
    if (store.get('progress', null)) return;
    var p = { v: 1, best: {}, days: {} };
    allAttempts().forEach(function (a) {
      var k = dayKey(a.finishedAt), b = p.best[a.exam];
      p.days[k] = (p.days[k] || 0) + 1;
      if (!b || (b.sig !== (a.sig || '') ? a.finishedAt > b.t : a.total > b.s)) p.best[a.exam] = { s: round1(a.total), sig: a.sig || '', t: a.finishedAt };
    });
    if (Object.keys(p.days).length) progSave(progMerge(p, null));
  }
  // A finished exam or a graded submission: one more for today, and the exam's best if it is one (score null: activity only).
  function progRecord(id, score, sig) {
    var p = progMerge(progGet(), null), k = dayKey(Date.now()), b = p.best[id];
    p.days[k] = (p.days[k] || 0) + 1;
    if (score !== null && score !== undefined && isFinite(score)) {
      var s = round1(Math.max(0, Math.min(100, score)));
      if (!b || b.sig !== (sig || '')) p.best[id] = { s: s, sig: sig || '', t: Date.now() };
      else if (s > b.s) { b.s = s; b.t = Date.now(); }
    }
    progSave(progTrim(p));
    acctPush();
  }
  // A completed complexity-drill run: counts as a day's activity (streak/heatmap) and keeps the best %.
  function progRecordDrill(correct, total) {
    var p = progMerge(progGet(), null), k = dayKey(Date.now());
    p.days[k] = (p.days[k] || 0) + 1;
    var pct = total ? round1(100 * correct / total) : 0, c = p.cx || { bestPct: 0, runs: 0, t: 0 };
    p.cx = { bestPct: Math.max(c.bestPct, pct), runs: c.runs + 1, t: Date.now() };
    progSave(progTrim(p));
    acctPush();
  }
  // The best kept in progress, if it is for the exam as it is now.
  function progBest(id) {
    var b = progGet().best[id];
    return b && (!KNOWN[id] || b.sig === examSig(KNOWN[id])) ? b.s : null;
  }
  function streaks(p) {
    var cur = 0, d = new Date();
    if (!p.days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
    while (p.days[dayKey(d.getTime())]) { cur++; d.setDate(d.getDate() - 1); }
    var best = 0, run = 0, prev = null;
    Object.keys(p.days).sort().forEach(function (k) {
      var t = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)).getTime();
      run = prev !== null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1;
      prev = t; if (run > best) best = run;
    });
    return { cur: cur, best: Math.max(best, cur) };
  }
  function activeDays(p, n) { var c = 0, d = new Date(); for (var i = 0; i < n; i++) { if (p.days[dayKey(d.getTime())]) c++; d.setDate(d.getDate() - 1); } return c; }
  // Activity squares: one per day, a column per week (Sunday first), the last column holding today.
  function heatHtml(p, weeks) {
    var today = new Date(); today.setHours(12, 0, 0, 0);
    var d = new Date(today); d.setDate(d.getDate() - (weeks - 1) * 7 - today.getDay());
    var cells = '', active = 0;
    for (var i = 0; i < weeks * 7; i++) {
      var k = dayKey(d.getTime()), n = p.days[k] || 0, fut = d > today;
      if (n && !fut) active++;
      cells += '<i' + (fut ? ' class="fut"' : '') + (n && !fut ? ' data-l="' + (n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4) + '"' : '') + ' title="' + esc(d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ': ' + (n ? n + (n === 1 ? ' graded run' : ' graded runs') : 'no practice')) + '"></i>';
      d.setDate(d.getDate() + 1);
    }
    return '<div class="heat-wrap"><div class="heat" role="img" aria-label="Practice over the last ' + weeks + ' weeks: ' + active + ' active days">' + cells + '</div></div>';
  }

  // ---------------------------------------------------------------- views: home
  function viewHome(scrollToExams, trackKey) {
    var track = TRACKS[trackKey] || TRACKS.midterm;
    setView(
      '<section class="hero"><div class="wrap grid">' +
      '<div><span class="kicker">Free · runs in your browser · nothing to install</span>' +
      '<h1>Get better at computer science, one problem at a time.</h1>' +
      '<p class="lede">Write C and C# right here and get graded on hundreds of hidden tests in seconds: LeetCode-style problems, coding-interview rounds and full practice exams, from warm-ups to hard. Physics 1M papers are here too.' +
      (acctEnabled() ? ' Sign in to keep your progress and streak on every device, or just start.' : '') + '</p>' +
      '<div class="ctas"><a class="btn primary lg" href="#code">Solve a problem</a><a class="btn lg" href="#exams">Take a practice exam</a><a class="btn ghost lg" href="#playground">Open the compiler</a></div>' +
      '<p class="facts" id="stats"><span>Counting problems…</span></p></div>' +
      '<div class="today" id="today"></div></div></section>' +
      '<section class="wrap" id="exams-sec"><div class="sec-head"><div><h2>Choose what to practise</h2></div>' +
      '<div class="filters"><div class="seg subj-seg" role="group" aria-label="Subject" id="subj-seg">' + Object.keys(SUBJECTS).map(function (k) {
        return '<button type="button" data-s="' + k + '" aria-pressed="' + (subjectOf(track.key).key === k) + '">' + SUBJECTS[k].name + '</button>';
      }).join('') + '</div><div class="seg track-seg" role="group" aria-label="Exam type" id="track-seg"></div><div class="seg" role="group" aria-label="Filter by level" id="diff-seg"></div></div></div>' +
      '<p class="muted shelf-note" id="shelf-note"></p>' +
      '<div class="exams" id="exam-grid">' + new Array(8).join('<div class="booklet skeleton" aria-hidden="true"></div>') + '</div></section>',
      scrollToExams ? (track.key === 'code' ? 'code' : 'exams') : '');
    paintToday();
    loadIndex().then(function (idx) {
      var tests = 0, qs = 0;
      idx.exams.forEach(function (e) { e.questions.forEach(function (q) { tests += q.tests; qs++; }); });
      var count = function (k) { return idx.exams.filter(function (e) { return trackOf(e.id).key === k; }).length; };
      $('#stats').innerHTML = [
        [count('code'), 'problems'], [count('midterm') + count('final') + count('interview'), 'C exams and interview rounds'], [count('quiz'), 'course quizzes'], [count('hw'), 'homework sets'], [count('bagrut') + count('bagrut-papers'), 'Bagrut questions in C#'],
        [count('physics-final') + count('physics-midterm'), 'physics papers'], [qs, 'questions'], [tests.toLocaleString('en-US'), 'hidden tests']
      ].filter(function (x) { return x[0]; }).map(function (x) { return '<span><b>' + x[0] + '</b> ' + x[1] + '</span>'; }).join('');
      var grid = $('#exam-grid');
      var NOTES = {
        midterm: 'Three questions, 75 minutes, like the 234114/7 midterm. Level 3 is calibrated on the real papers.',
        final: 'Four questions, three hours, like the 234114/7 final: complexity, two algorithms with complexity requirements, recursion. Questions marked Technion retell real past finals.',
        interview: 'Two problems, 45 minutes, in C. Levels and the companies candidates report them at, as on LeetCode.',
        code: 'alooCode: single problems by level and topic, like LeetCode. Solve in C, JavaScript or Python, submit as often as you like, and collect the green ticks.',
        hw: 'The course\'s homework sets, in the order they were given, with every question of each set. Graded the way Gradescope grades: the output has to match exactly (capital letters, spaces and newlines too) and main has to return 0. The course\'s rules for each set (no arrays, no malloc, 16-line functions, ...) are checked as you submit. The model solutions of a set appear once its deadline has passed.',
        quiz: 'The course\'s weekly "End of week" quizzes (weeks 6-10), one per topic in the order the course teaches them, kept in the course\'s own Hebrew. Each question names its week; an answer the key does not settle is marked as not verified and accepts either choice.',
        bagrut: 'Computer Science Bagrut, 5 units (899381), in C#: chains of nodes and queues with the course\'s Unit4 classes. Practice questions written for aloo: write iterative methods, and trace recursive ones (what does the method return?). Level 3 is calibrated on the real papers (2016-2024), which have their own tab. Solve in the editor: a real C# compiler runs in your browser.',
        'bagrut-papers': 'Questions from real Bagrut papers (899381, 2016-2024), retold in aloo\'s words, each with its sitting and question number. The methods to write are graded on hidden tests written for aloo; the recursion questions are traced, as on the paper. The practice questions written for aloo are in the Practice tab.',
        'physics-final': 'Physics 1M (114071) finals, multiple choice, three hours, like the real papers: the questions, their drawings and the official answers. The practice finals and topic sets are written for aloo.',
        'physics-midterm': 'Practice midterms on the first half of Physics 1M (vectors and kinematics, Newton\'s laws, reference frames, work and energy), in the finals\' multiple-choice style. The ones marked Technion are real past midterms with their official answers; the others are written for aloo.'
      };
      var topic = '', query = '';
      // alooCode is a problem list, not a shelf of booklets: status, number, title, level, topics; filters by topic and name.
      function topicsOf(e) { var t = []; e.questions.forEach(function (q) { (q.topics || []).forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); }); }); return t; }
      // A course exercise names its week ("Course exercise · Week 6") beside its title.
      function courseWeek(e) {
        var m = e.category === 'course' && /Week \d+/.exec(e.questions[0].source_ref || '');
        return m ? ' <small class="code-wk">' + esc(m[0]) + '</small>' : '';
      }
      function renderCode(list) {
        var lvl = isBagrut(track.key) ? { 1: 'easy', 2: 'easy', 3: 'medium', 4: 'hard' } : { 1: 'easy', 2: 'medium', 3: 'hard' };
        var solved = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key && bestFor(e.id) === 100; }).length;
        var total = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key; }).length;
        grid.className = 'code-wrap';
        // Browse by topic, like LeetCode: a chip per topic with its solved/total, click to filter. "All topics" clears.
        var stats = codeTopicStats();
        var chips = '<button type="button" class="topic-chip' + (topic ? '' : ' on') + '" data-topic="" aria-pressed="' + (!topic) + '">All topics <span class="tc-n tnum">' + solved + '/' + total + '</span></button>' +
          stats.map(function (t) { return '<button type="button" class="topic-chip' + (t.name === topic ? ' on' : '') + '" data-topic="' + esc(t.name) + '" aria-pressed="' + (t.name === topic) + '">' + esc(t.name) + ' <span class="tc-n tnum">' + t.solved + '/' + t.total + '</span></button>'; }).join('');
        grid.innerHTML = '<div class="code-bar"><input class="input" id="code-q" type="search" placeholder="Search problems" value="' + esc(query) + '" aria-label="Search problems">' +
          '<span class="muted code-count tnum">' + solved + ' / ' + total + ' solved</span></div>' +
          '<div class="topic-chips" role="group" aria-label="Filter by topic">' + chips + '</div>' +
          (list.length ? '<div class="table-scroll"><table class="code-table"><thead><tr><th class="st" aria-label="Status"></th><th>#</th><th>Title</th><th>Level</th><th>Topics</th></tr></thead><tbody>' + list.map(function (e) {
            var best = bestFor(e.id);
            return '<tr><td class="st">' + (best === 100 ? '<span class="tick" title="Solved">✓</span>' : best !== null ? '<span class="half" title="Attempted">◐</span>' : '') + '</td>' +
              '<td class="tnum muted">' + examNum(e.id) + '</td><td><a href="#' + e.id + '">' + esc(e.title_en) + '</a>' + courseWeek(e) + '</td>' +
              '<td><span class="lvl ' + lvl[e.difficulty] + '">' + levelName(e.id, e.difficulty) + '</span></td>' +
              '<td class="tags">' + topicsOf(e).map(function (t) { return '<button type="button" class="tag-btn' + (t === topic ? ' on' : '') + '" data-topic="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted">No problems match this filter.</p>');
        $('#code-q').addEventListener('input', function () { query = this.value; var pos = this.selectionStart; render(curD); var i = $('#code-q'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } });
        $$('[data-topic]', grid).forEach(function (b) { b.addEventListener('click', function () { topic = this.getAttribute('data-topic'); render(curD); }); });
      }
      function codeTopics() {
        var seen = {};
        idx.exams.forEach(function (e) { if (trackOf(e.id).key === track.key) topicsOf(e).forEach(function (t) { seen[t] = 1; }); });
        return Object.keys(seen).sort();
      }
      // Each topic with how many problems carry it and how many you have solved — popular topics first, then A→Z.
      function codeTopicStats() {
        var m = {};
        idx.exams.forEach(function (e) {
          if (trackOf(e.id).key !== track.key) return;
          var done = bestFor(e.id) === 100;
          topicsOf(e).forEach(function (t) { if (!m[t]) m[t] = { name: t, total: 0, solved: 0 }; m[t].total++; if (done) m[t].solved++; });
        });
        return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.total - a.total || (a.name < b.name ? -1 : 1); });
      }
      var curD = 0;
      function render(d) {
        curD = d;
        var mine = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key; });
        // Easiest first, then by number.
        var list = mine.filter(function (e) { return !d || (String(d).indexOf('cat:') === 0 ? e.category === String(d).slice(4) : e.difficulty === +d); }).sort(function (a, b) {
          return a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1);
        });
        if (track.key === 'code' || isBagrut(track.key)) {
          var ql = query.trim().toLowerCase();
          return renderCode(list.filter(function (e) {
            return (!topic || topicsOf(e).indexOf(topic) >= 0) && (!ql || (e.title_en + ' ' + e.title_he).toLowerCase().indexOf(ql) >= 0);
          }).sort(function (a, b) { return isBagrut(track.key) ? a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1) : a.id < b.id ? -1 : 1; }));
        }
        grid.className = 'exams';
        grid.innerHTML = list.length ? list.map(function (e) {
          var best = bestFor(e.id), nt = e.questions.reduce(function (a, q) { return a + q.tests; }, 0);
          var srcs = [];
          e.questions.forEach(function (q) { if (q.source && srcs.indexOf(q.source) < 0) srcs.push(q.source); });
          var cat = CATEGORIES[e.category];
          return '<a class="booklet" href="#' + e.id + '" data-diff="' + e.difficulty + '"' + (cat ? ' data-cat="' + esc(e.category) + '"' : '') + '>' +
            '<div class="top"><span class="eyebrow">' + levelName(e.id, e.difficulty) + (cat ? ' <span class="badge-pred" data-cat="' + esc(e.category) + '">' + esc(cat.name) + '</span>' : '') + '</span>' + pips(e.difficulty, levelCount(e.id)) + '</div>' +
            '<div><span class="num">' + esc(examLabel(e.id)) + '</span></div>' +
            '<div style="display:grid;gap:10px;align-content:start"><h3>' + esc(e.title_en) + '<span class="he" dir="rtl">' + esc(e.title_he) + '</span></h3>' +
            '<ol class="qs">' + e.questions.map(function (q, i) {
              // Companies on interview questions; a question's source only when the exam mixes sources (the chips below list them).
              var tag = q.companies && q.companies.length ? q.companies.join(' · ') : srcs.length > 1 ? q.source || '' : '';
              return '<li><b>Q' + (i + 1) + '</b><span>' + esc(q.title_en) + (tag ? '<small class="q-src">' + esc(tag) + '</small>' : '') + '</span></li>';
            }).join('') + '</ol></div>' +
            '<div class="foot"><span class="tnum">' + (nt ? nt + ' hidden tests' : e.questions.length + ' questions') + ' · ' + fmtMin(e.duration_min) + ' h</span>' +
            (best !== null ? '<span class="best has" title="Your best score">' + round1(best) + '</span>' : '<span class="best muted">new</span>') + '</div>' +
            (srcs.length ? '<div class="srcs" title="Where the questions come from">' + srcs.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</a>';
        }).join('') : '<p class="muted">No exams here yet.</p>';
      }
      function setTrack(k) {
        track = TRACKS[k] || TRACKS.midterm;
        var subj = subjectOf(track.key);
        // A track shows up once it has exams; an empty one falls through to the subject's next track.
        var has = function (tk) { return idx.exams.some(function (e) { return trackOf(e.id).key === tk; }); };
        if (!has(track.key)) { var alt = subj.tracks.filter(has)[0]; if (alt) track = TRACKS[alt]; }
        subj = { key: subj.key, tracks: subj.tracks.filter(has) };
        $$('#subj-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.s === subj.key)); });
        $('#track-seg').innerHTML = subj.tracks.map(function (tk) { return '<button type="button" data-t="' + tk + '" aria-pressed="' + (tk === track.key) + '">' + TRACKS[tk].name + '</button>'; }).join('');
        $('#track-seg').hidden = subj.tracks.length < 2;
        markNav(track.key === 'code' ? 'code' : 'exams');
        $$('#track-seg button').forEach(function (b) {
          b.addEventListener('click', function () {
            setTrack(b.dataset.t);
            try { history.replaceState(null, '', '#' + track.hash); } catch (e) { /* ignore */ }
            document.title = PAGE_TITLES[track.hash] + ' · aloo';
          });
        });
        var mine = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key; });
        var segs = [['0', 'All']].concat(Object.keys(track.levels).map(function (l) { return [l, track.levels[l]]; }));
        Object.keys(CATEGORIES).forEach(function (c) { if (mine.some(function (e) { return e.category === c; })) segs.push(['cat:' + c, CATEGORIES[c].name]); });
        $('#diff-seg').hidden = segs.length <= 2;
        $('#diff-seg').innerHTML = segs.map(function (x, i) { return '<button type="button" data-d="' + x[0] + '" aria-pressed="' + (i === 0) + '">' + x[1] + '</button>'; }).join('');
        $('#shelf-note').textContent = NOTES[track.key];
        $$('#diff-seg button').forEach(function (b) {
          b.addEventListener('click', function () {
            $$('#diff-seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
            render(b.dataset.d === '0' ? 0 : b.dataset.d);
          });
        });
        render(0);
      }
      $$('#subj-seg button').forEach(function (b) {
        b.addEventListener('click', function () {
          setTrack(SUBJECTS[b.dataset.s].tracks[0]);
          try { history.replaceState(null, '', '#' + track.hash); } catch (e) { /* ignore */ }
          document.title = PAGE_TITLES[track.hash] + ' · aloo';
        });
      });
      setTrack(track.key);
      if (scrollToExams) $('#exams-sec').scrollIntoView({ block: 'start' });
    }).catch(function (err) {
      $('#exam-grid').innerHTML = '<p class="muted">The exam list did not load (' + esc(err.message) + '). Reload the page to try again.</p>';
    });
    if (scrollToExams) setTimeout(function () { var s = $('#exams-sec'); if (s) s.scrollIntoView({ block: 'start' }); }, 30);
  }

  // ---------------------------------------------------------------- views: lobby
  // The exam in progress lives in localStorage; when a write fails the newest copy is kept in memory so the
  // submissions made so far still count when the exam is finished.
  var sessionMem = {};
  var liveSessions = {};   // the exam open in this tab: restored if something else cleared the browser's storage
  // Anything read from storage is untrusted (another tab, an old version, hand edits): rebuild the parts the app indexes.
  function cleanSession(s, id) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    var subs = {};
    var qn = trackOf(id).questions, answers = {};
    for (var n = 1; n <= qn; n++) {
      subs[n] = s.subs && Array.isArray(s.subs[n]) ? s.subs[n].filter(function (r) { return r && typeof r.code === 'string'; }) : [];
      if (s.answers && Array.isArray(s.answers[n])) answers[n] = s.answers[n].map(function (v) { return typeof v === 'number' && v >= 0 && v < 26 ? v : null; });
    }
    s.subs = subs; s.answers = answers; s.exam = id; s.cur = s.cur >= 1 && s.cur <= qn ? s.cur : 1;
    return s;
  }
  function getSession(id) {
    var s = cleanSession(sessionMem[id] || store.get('session.' + id, null), id);
    if (!s && liveSessions[id]) { s = liveSessions[id]; saveSession(s); toast('Your saved exam data was cleared elsewhere. It was restored from this tab.'); }
    return s;
  }
  function saveSession(s) {
    if (liveSessions[s.exam]) liveSessions[s.exam] = s;
    if (store.set('session.' + s.exam, s)) delete sessionMem[s.exam]; else sessionMem[s.exam] = s;
  }
  function endSession(id) { delete sessionMem[id]; delete liveSessions[id]; store.del('session.' + id); [1, 2, 3, 4].forEach(function (n) { store.del(draftKey(id, n)); }); }

  function viewLobby(id) {
    // An alooCode problem opens straight in the editor, untimed, with the hidden tests on every submission.
    if (editorTrack(id)) {
      if (!getSession(id)) saveSession({ exam: id, startedAt: Date.now(), allowance: null, deadline: null, block: false, realistic: false, practice: true, cur: 1, subs: { 1: [], 2: [], 3: [] } });
      location.replace('#' + id + '-live');
      return;
    }
    var back = '<a class="btn ghost sm" href="#' + trackOf(id).hash + '">← All ' + trackOf(id).name.toLowerCase() + '</a>';
    setView('<div class="wrap page">' + back + '<p class="muted" style="margin-top:20px">Loading ' + esc(examLabel(id).toLowerCase()) + '…</p></div>', 'exams');
    loadExam(id).then(function (ex) {
      var sess = getSession(id);
      var attempts = attemptsFor(id).slice().reverse();
      var totalTests = ex.questions.reduce(function (a, q) { return a + q.tests.length; }, 0);
      var base = ex.duration_min, allow = [base, Math.round(base * 1.25), Math.round(base * 1.5)];
      var state = { allowance: base, block: true, realistic: false, practice: false };
      var gradeNotes = [];
      ex.questions.forEach(function (q) {
        if (isChoice(q) && q.parts.length > 1) gradeNotes.push('Q' + q.n + ' is multiple choice with ' + q.parts.length + ' parts; each part is an equal share of its points.');
        if (q.no_loops) gradeNotes.push('Q' + q.n + ' allows recursion only: a submission that uses a loop scores 0, as in the course.');
        if (q.readonly_array) gradeNotes.push('Q' + q.n + ' must not change its array, not even temporarily: a change is flagged like the other code rules.');
      });
      var html = '<div class="wrap page">' + back +
        '<div style="margin-top:18px;display:flex;gap:14px;align-items:baseline;flex-wrap:wrap"><span class="eyebrow">' + esc(examLabel(id)) + ' · ' + levelName(id, ex.difficulty) + '</span>' + pips(ex.difficulty, levelCount(id)) +
        (CATEGORIES[ex.category] ? '<span class="badge-pred" data-cat="' + esc(ex.category) + '">' + esc(CATEGORIES[ex.category].name) + '</span>' : '') + '</div>' +
        (CATEGORIES[ex.category] ? '<p class="pred-note" id="pred-note" data-cat="' + esc(ex.category) + '">' + CATEGORIES[ex.category].note + (ex.note_en ? ' ' + esc(ex.note_en) : '') + '</p>' : '') +
        '<h1 style="margin-top:8px">' + esc(ex.title_en) + ' <span class="he muted" dir="rtl" style="font-size:.55em;font-weight:600">' + esc(ex.title_he) + '</span></h1>' +
        '<p class="muted" style="margin-top:10px;max-width:60ch">' + esc(ex.subtitle_en) + '</p>' +
        '<div class="lobby"><div style="display:grid;gap:20px;min-width:0">' +
        '<div class="panel"><h2>Questions</h2><ol class="qlist">' + ex.questions.map(function (q) {
          return '<li><span class="qn">Q' + q.n + '</span><span class="qt">' + esc(q.title_en) + '<small>' + esc(q.topics.join(' · ')) + '</small>' +
            (q.source ? '<small class="q-src">Source: ' + esc(sourceText(q)) + '</small>' : '') +
            (q.companies && q.companies.length ? '<small class="q-src">Reported at: ' + esc(q.companies.join(', ')) + '</small>' : '') + '</span><span class="chip tnum">' + q.points + ' pts</span></li>';
        }).join('') + '</ol></div>' +
        '<div class="panel"><h2>How this exam is graded</h2><div class="table-scroll"><table class="prose" style="margin:0"><thead><tr><th>Question</th><th>Points</th><th>Hidden tests</th><th>Signature</th></tr></thead><tbody>' +
        ex.questions.map(function (q) { return '<tr><td>Q' + q.n + '</td><td class="tnum">' + q.points + '</td><td class="tnum">' + (isChoice(q) ? q.parts.length + (q.parts.length > 1 ? ' answers' : ' answer') : q.tests.length) + '</td><td>' + (isChoice(q) ? 'Multiple choice' : '<code>' + esc(q.signature) + '</code>') + '</td></tr>'; }).join('') +
        '</tbody></table></div><p class="muted" style="margin-top:12px;font-size:13.5px">Each question scores points × (hidden tests passed ÷ hidden tests). A program that prints <code>I_dont_know</code> gets 20% of that question. Compilation errors score 0. Code-rule problems (library functions, globals, a changed <code>main</code>) are flagged, like the manual review would.</p>' +
        (gradeNotes.length ? '<ul class="muted grade-notes">' + gradeNotes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
        '<div class="panel"><h2>Prefer your own IDE?</h2><p class="muted" style="font-size:14px;margin-bottom:12px">The exam has an editor with a Submit button. To work in CLion or VS Code instead, take the C skeleton files, the questions as a PDF and <code>student_tests.json</code> with a few tests per question (run them with <code>python3 run_tests.py</code>), then upload each <code>' + trackOf(id).file + 'N.c</code> inside the exam.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary sm" type="button" id="dl-folder" data-dl hidden>Download starter files (.zip)</button>' +
        ex.questions.map(function (q) { return '<button class="btn sm" type="button" data-dl hidden data-skel="' + q.n + '">Download ' + srcName(id, q.n) + '</button>'; }).join('') +
        (onClaude() ? '' : '<a class="btn sm" href="' + pdfLink(ex, 'he') + '" target="_blank" rel="noopener">PDF (עברית)</a><a class="btn sm" href="' + pdfLink(ex, 'en') + '" target="_blank" rel="noopener">PDF (English)</a>') + '</div></div>' +
        '<details class="panel" id="sol-panel"><summary style="cursor:pointer;font-weight:700;font-family:var(--f-display);font-size:20px">Model solutions <span class="chip warn" style="margin-left:8px">spoilers</span></summary><div id="sol-body" style="margin-top:14px;display:grid;gap:14px"><p class="muted">Try the exam first. Solutions are also shown on your results page.</p><div><button class="btn sm" type="button" id="sol-show">Show the solutions anyway</button></div></div></details>' +
        '</div><div style="display:grid;gap:20px;min-width:0">' +
        (sess ? '<div class="panel" style="border-color:var(--hl-strong)"><h2>Exam in progress</h2><p class="muted" style="font-size:14px">Started ' + esc(fmtDate(sess.startedAt)) + '. ' + (sess.deadline ? 'Time left: <b class="tnum">' + esc(fmtClock(sess.deadline - Date.now())) + '</b>' : 'Untimed.') + '</p><div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><a class="btn primary" href="#' + id + '-live">Resume exam</a><button class="btn danger" type="button" id="abandon">Discard attempt</button></div><div id="abandon-confirm" hidden style="margin-top:12px"><p style="font-size:14px">Discard this attempt and its submissions? Your files stay on your computer.</p><div style="display:flex;gap:8px;margin-top:8px"><button class="btn sm danger" type="button" id="abandon-yes">Discard</button><button class="btn sm" type="button" id="abandon-no">Keep it</button></div></div></div>' : '') +
        '<div class="panel"><h2>Start the exam</h2><div class="opts">' +
        '<div class="field"><label>Time allowance</label><div class="allow" role="group" aria-label="Time allowance">' +
        '<button type="button" data-a="' + allow[0] + '" aria-pressed="true"><b>' + fmtMin(allow[0]) + '</b><span>Standard</span></button>' +
        '<button type="button" data-a="' + allow[1] + '"><b>' + fmtMin(allow[1]) + '</b><span>+25%</span></button>' +
        '<button type="button" data-a="' + allow[2] + '"><b>' + fmtMin(allow[2]) + '</b><span>+50%</span></button>' +
        '<button type="button" data-a="0"><b>∞</b><span>Untimed</span></button></div></div>' +
        '<label class="check"><input type="checkbox" id="opt-block" checked><span><b>Stop at the bell</b><span>Like the real exam: when time runs out, submissions close and grading starts.</span></span></label>' +
        '<label class="check"><input type="checkbox" id="opt-practice"><span><b>Practice mode</b><span>Show the hidden-test score on every submission. The real exam does not.</span></span></label>' +
        '<button class="btn hl-btn" type="button" id="start" style="padding:13px 18px;font-size:15px">' + (sess ? 'Start a new attempt' : 'Start exam') + ' · <span id="start-time">' + fmtMin(base) + '</span></button>' +
        '<p class="muted" style="font-size:12.5px">' + totalTests + ' hidden tests · your code stays in this browser.</p></div></div>' +
        (attempts.length ? '<div class="panel"><h2>Your attempts</h2><div class="attempts">' + attempts.map(function (a) {
          return '<a href="#' + id + '-r' + esc(a.id) + '"><span>' + esc(fmtDate(a.finishedAt)) + (a.practice ? ' · practice' : '') + '</span><b class="tnum">' + round1(a.total) + ' / 100</b></a>';
        }).join('') + '</div></div>' : '') +
        '</div></div></div>';
      setView(html, 'exams');
      $$('.allow button').forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.allow button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          state.allowance = +b.dataset.a;
          $('#start-time').textContent = state.allowance ? fmtMin(state.allowance) : 'untimed';
        });
      });
      $$('[data-skel]').forEach(function (b) { b.addEventListener('click', function () { var q = ex.questions[+b.dataset.skel - 1]; saveSource(srcName(id, q.n), q.skeleton); }); });
      $('#dl-folder').addEventListener('click', function () { downloadStarter(ex); });
      $('#sol-show').addEventListener('click', function () {
        $('#sol-body').innerHTML = ex.questions.map(function (q) { return '<div style="display:grid;gap:8px"><b>Q' + q.n + ' · ' + esc(q.title_en) + '</b>' + (q.solution ? codeBlock(q.solution, q.lang) + explainHtml(q) : '<p class="muted">Published after the deadline.</p>') + '</div>'; }).join('');
        highlightIn($('#sol-body')); mountVizIn($('#sol-body'));
      });
      if (sess) {
        $('#abandon').addEventListener('click', function () { $('#abandon-confirm').hidden = false; });
        $('#abandon-no').addEventListener('click', function () { $('#abandon-confirm').hidden = true; });
        $('#abandon-yes').addEventListener('click', function () { endSession(id); toast('Attempt discarded'); route(); });
      }
      $('#start').addEventListener('click', function () {
        var now = Date.now();
        var s = {
          exam: id, startedAt: now, allowance: state.allowance || null,
          deadline: state.allowance ? now + state.allowance * 60000 : null,
          block: $('#opt-block').checked, realistic: false, practice: $('#opt-practice').checked,
          cur: 1, subs: ex.questions.reduce(function (o, q) { o[q.n] = []; return o; }, {})
        };
        saveSession(s);
        location.hash = id + '-live';
      });
    }).catch(function (err) {
      setView('<div class="wrap page">' + back + '<h1 style="margin-top:18px">This exam did not load</h1><p class="muted" style="margin-top:10px">' + esc(err.message) + '</p></div>', 'exams');
    });
  }

  // ---------------------------------------------------------------- views: workspace
  // ---------------------------------------------------------------- the question as a printed page
  // Used by the exam screen and by the PDF print view, so the two cannot drift apart.
  var LABELS = {
    he: { q: 'שאלה', pts: 'נקודות', ex: 'דוגמאות:', notes: 'הערות:', input: 'קלט', output: 'פלט', why: 'הסבר', typed: 'קלט מוקלד', unofficial: 'תרגול לא רשמי · אינו קשור לטכניון', course: 'תרגול לבוחן אמצע · 234114/234117',
      source: 'מקור', asked: 'דווח שנשאלה בראיונות ב', table: 'טבלת התשובות', answers: 'סעיפים לתשובה:', parts: 'סעיף' },
    en: { q: 'Question', pts: 'points', ex: 'Examples:', notes: 'Notes:', input: 'Input', output: 'Output', why: 'Explanation', typed: 'Typed input', unofficial: 'Unofficial practice · not affiliated with the Technion', course: 'Midterm practice · 234114/234117',
      source: 'Source', asked: 'Reported at', table: 'Answer table', answers: 'Parts to answer:', parts: 'Part' }
  };
  // Course exams (midterms, finals, physics) are drawn like the real Technion papers: the course on one side, the
  // semester and moed on the other, a rule under them; aloo's mark stands where the Technion logo would (no Technion
  // name or logo: aloo is unofficial).
  var TECH_TRACKS = { midterm: 1, final: 1, quiz: 1, 'physics-final': 1, 'physics-midterm': 1 };
  function isTech(ex) { return !!TECH_TRACKS[trackOf(ex.id).key]; }
  var COURSE_NAME = {
    cs: { he: 'מבוא למדעי המחשב מ\'/ח\'', en: 'Introduction to Computer Science M/H', code: '234114 / 234117' },
    physics: { he: 'פיזיקה 1מ\'', en: 'Physics 1M', code: '114071' }
  };
  function semesterText(ex, lang) {
    var tq = ex.questions.filter(function (q) { return /technion/i.test(q.source || ''); })[0];
    var m = tq && /^(Winter|Spring|Summer)\s+(\d{4}(?:\/\d{2})?)\s*·\s*(Moed\s+[A-Z]\d?|Midterm)/.exec(tq.source_ref || '');
    if (!m) return lang === 'he' ? 'תרגול · aloo' : 'Practice · aloo';
    if (lang !== 'he') return m[1] + ' ' + m[2] + ' · ' + m[3];
    var sem = { Winter: 'חורף', Spring: 'אביב', Summer: 'קיץ' }[m[1]];
    var mo = m[3].replace(/^Moed\s+/, '');
    var moed = mo === 'Midterm' ? 'בוחן אמצע' : 'מועד ' + ({ A: 'א\'', A1: 'א\'1', A2: 'א\'2', B: 'ב\'', C: 'ג\'' }[mo] || mo);
    return 'סמסטר ' + sem + ' ' + m[2] + ' · ' + moed;
  }
  function paperHead(ex, lang) {
    var L = LABELS[lang];
    // a homework set is named as the course names it ("HW 1", "תרגיל בית 1"); the other tracks by their number
    var num = trackOf(ex.id).key === 'hw' ? (lang === 'he' ? 'תרגיל בית ' : 'HW ') + examNum(ex.id) : examNum(ex.id);
    if (isTech(ex)) {
      var c = COURSE_NAME[subjectOf(trackOf(ex.id).key).key];
      return '<div class="paper-head tp-head"><div class="tp-col"><b>' + (lang === 'he' ? c.he : c.en) + '</b><span dir="ltr">' + c.code + '</span></div>' +
        '<div class="tp-mark" aria-hidden="true"><b>aloo</b><span lang="ar">الوو</span></div>' +
        '<div class="tp-col tp-end"><b>' + esc(semesterText(ex, lang)) + '</b><span>' + esc(num + ' · ' + (lang === 'he' ? ex.title_he : ex.title_en)) + '</span></div>' +
        '<div class="tp-note">' + L.unofficial + '</div></div>';
    }
    return '<div class="paper-head"><span class="ph-brand"><b>aloo</b> <span lang="ar">الوو</span></span><span class="ph-exam">' + esc(num + ' · ' + (lang === 'he' ? ex.title_he : ex.title_en)) + '</span><span class="ph-note">' + L.unofficial + '</span></div>';
  }
  // An example's input as the function receives it, the way the question writes it: `arr = {3, 1, 3}`, `n = 3`, `k = 2`.
  // The typed input of a question with an array is "n, then n elements, then the other arguments" (read_arr, then
  // scanf in parameter order), so a leading 5 is the length, not an element. Only used when every value is accounted
  // for; anything else (no array, a custom format) shows the typed input alone.
  function callArgs(signature, input) {
    var m = /\(([^)]*)\)/.exec(signature || '');
    if (!m) return null;
    var params = m[1].split(',').map(function (p) {
      var t = p.trim(), arr = /\[\s*\]$/.test(t), name = (/([A-Za-z_]\w*)\s*(\[\s*\])?$/.exec(t) || [])[1];
      return { name: name, arr: arr, chr: arr && /^char\b/.test(t), num: !arr && /^(int|long long|long|short)\b/.test(t) };
    });
    if (!params.some(function (p) { return p.arr; })) return null;
    var pos = 0, src = String(input);
    function skip() { while (pos < src.length && /\s/.test(src[pos])) pos++; }
    function int() { skip(); var r = /^-?\d+/.exec(src.slice(pos)); if (!r) return null; pos += r[0].length; return r[0]; }
    function chr() { skip(); return pos < src.length ? src[pos++] : null; }
    var out = [], used = {};
    for (var i = 0; i < params.length; i++) {
      var p = params[i];
      if (!p.name || used[i]) continue;
      if (p.arr) {
        var len = params[i + 1];
        if (!len || !len.num) return null;
        var n = int(); if (n === null || +n < 0 || +n > 60) return null;
        var vals = [];
        for (var j = 0; j < +n; j++) { var v = p.chr ? chr() : int(); if (v === null) return null; vals.push(p.chr ? "'" + v + "'" : v); }
        out.push(p.name + ' = {' + vals.join(', ') + '}', len.name + ' = ' + n); used[i + 1] = 1;
      } else if (p.num) {
        var x = int(); if (x === null) return null; out.push(p.name + ' = ' + x);
      } else return null;
    }
    skip();
    return pos === src.length ? out : null;
  }
  // The course's Unit4 classes, as the Bagrut papers list them: every Bagrut question shows the operations it may use.
  function unit4Html(qq, lang) {
    var rtl = lang === 'he', code = qq.skeleton + qq.statement_en;
    var rows = [];
    if (/Node</.test(code)) rows = rows.concat([['Node<T>(T x)', 'יוצרת חוליה שערכה x והבאה אחריה null', 'creates a node with value x and next null'], ['Node<T>(T x, Node<T> next)', 'יוצרת חוליה שערכה x והבאה אחריה next', 'creates a node with value x followed by next'],
      ['T GetValue()', 'מחזירה את ערך החוליה', 'returns the node\'s value'], ['Node<T> GetNext()', 'מחזירה את החוליה הבאה (או null)', 'returns the next node (or null)'], ['bool HasNext()', 'האם יש חוליה הבאה', 'is there a next node'],
      ['void SetValue(T x)', 'משנה את ערך החוליה ל־x', 'sets the value to x'], ['void SetNext(Node<T> next)', 'משנה את החוליה הבאה ל־next', 'sets the next node']]);
    if (/Queue</.test(code)) rows = rows.concat([['Queue<T>()', 'יוצרת תור ריק', 'creates an empty queue'], ['void Insert(T x)', 'מכניסה את x לסוף התור', 'inserts x at the tail'], ['T Remove()', 'מוציאה את האיבר שבראש התור ומחזירה אותו', 'removes the head item and returns it'],
      ['T Head()', 'מחזירה את האיבר שבראש התור בלי להוציא אותו', 'returns the head item without removing it'], ['bool IsEmpty()', 'האם התור ריק', 'is the queue empty']]);
    if (!rows.length) return '';
    return '<details class="unit4"' + (rtl ? ' dir="rtl"' : '') + '><summary>' + (rtl ? 'המחלקות חוליה ותור (Unit4.CollectionsLib)' : 'The Node and Queue classes (Unit4.CollectionsLib)') + '</summary><div class="table-scroll"><table class="md-table"><tbody>' +
      rows.map(function (r) { return '<tr><td dir="ltr"><code>' + esc(r[0]) + '</code></td><td>' + esc(rtl ? r[1] : r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
  }
  function paperHtml(ex, qq, lang, withHead) {
    var L = LABELS[lang], rtl = lang === 'he';
    var parts = splitNotes(rtl ? qq.statement_he : qq.statement_en);
    var mm = function (h) { return mathIn(h, qq); };
    var srcLine = (qq.source ? '<p class="q-source">' + L.source + ': <bdi>' + esc(sourceText(qq)) + '</bdi></p>' : '') +
      (qq.companies && qq.companies.length ? '<p class="q-source">' + L.asked + ': <bdi>' + esc(qq.companies.join(', ')) + '</bdi></p>' : '');
    // Multiple choice: the figures, then the options as printed (or the parts and the letter table of the complexity question).
    var figs = isChoice(qq) && qq.figures && qq.figures.length ? '<div class="q-figs">' + qq.figures.map(function (src, i) { var sz = qq.figure_sizes && qq.figure_sizes[i]; return '<img src="' + esc(src) + '"' + (sz && sz[0] > 0 && sz[1] > 0 ? ' width="' + (sz[0] | 0) + '" height="' + (sz[1] | 0) + '"' : '') + ' alt="' + L.q + ' ' + qq.n + ', ' + (rtl ? 'איור' : 'figure') + ' ' + (i + 1) + '" loading="lazy" decoding="async">'; }).join('') + '</div>' : '';
    var bigO = '';
    if (isChoice(qq)) {
      var hasTable = qq.parts.some(function (p) { return p.options === 'bigO'; });
      bigO = (qq.parts.length > 1 || hasTable ? '<h3 class="sec-h">' + L.answers + '</h3><ol class="parts-list">' + qq.parts.map(function (p) { return '<li>' + mm(mdInline(rtl ? p.prompt_he : p.prompt_en)) + '</li>'; }).join('') + '</ol>' : '') +
        qq.parts.filter(function (p) { return p.options !== 'bigO'; }).map(function (p) {
          // Nine or ten options (the 2004-2006 papers) run down two columns, a-e then f-j, so the figure keeps its size on the page.
          var two = p.options.length > 8;
          return '<ol class="opts-list' + (two ? ' opts-2col" style="grid-template-rows:repeat(' + Math.ceil(p.options.length / 2) + ',auto)' : '') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '">' + p.options.map(function (o, k) { return '<li><b>' + optLabel(k, lang) + '.</b> <span>' + mm(mdInline(rtl ? o.he : o.en)) + '</span></li>'; }).join('') + '</ol>';
        }).join('') +
        (hasTable ? '<h3 class="sec-h">' + L.table + '</h3><div class="bigo" dir="ltr">' + BIG_O.map(function (t, i) { return '<span><b>' + String.fromCharCode(97 + i) + '</b> Θ(' + t + ')</span>'; }).join('') + '</div>' : '');
    }
    var rows = qq.examples.map(function (e) {
      var why = rtl ? e.explain_he : e.explain_en;
      var args = e.args || callArgs(qq.signature, e.input);
      var inCell = args ? '<div class="call" dir="ltr">' + args.map(function (x) { return '<code>' + esc(x) + '</code>'; }).join('') + '</div>' +
        '<div class="typed"><span>' + L.typed + '</span><pre>' + esc(e.input) + '</pre></div>' : '<pre>' + esc(e.input) + '</pre>';
      return '<tr><td data-label="' + L.input + '">' + inCell + '</td><td data-label="' + L.output + '"><pre>' + esc(e.output) + '</pre></td><td data-label="' + L.why + '">' + (why ? mdInline(why) : '') + '</td></tr>';
    }).join('');
    return '<article class="paper' + (isTech(ex) ? ' tp' : '') + '" ' + (rtl ? 'dir="rtl" lang="he"' : 'lang="en"') + ' aria-label="' + L.q + ' ' + qq.n + '">' + (withHead ? paperHead(ex, lang) : '') +
      '<header class="q-head"><h2>' + L.q + ' ' + qq.n + ': [' + qq.points + ' ' + L.pts + ']</h2><p class="q-title">' + esc(rtl ? qq.title_he : qq.title_en) + '</p>' + srcLine + '</header>' +
      '<div class="stmt">' + mm(md(parts.body)) + '</div>' + figs + bigO +
      (rows ? '<h3 class="sec-h">' + L.ex + '</h3><div class="table-scroll"><table class="ex-table"><thead><tr><th>' + L.input + '</th><th>' + L.output + '</th><th>' + L.why + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '') +
      (parts.notes ? '<h3 class="sec-h">' + L.notes + '</h3><div class="stmt notes">' + mm(md(parts.notes)) + '</div>' : '') + (isCs(qq) ? unit4Html(qq, lang) : '') + '</article>';
  }
  function durationText(min, lang) {
    if (min === 75) return lang === 'he' ? 'שעה ורבע' : 'one hour and a quarter';
    if (min === 90) return lang === 'he' ? 'שעה וחצי' : 'one hour and a half';
    var h = Math.floor(min / 60), m = Math.round(min % 60);
    if (!h) return lang === 'he' ? m + ' דקות' : m + ' minutes';
    return lang === 'he' ? h + ' שעות' + (m ? ' ו-' + m + ' דקות' : '') : h + ' h' + (m ? ' ' + m + ' min' : '');
  }
  // Cover page of the PDF: general instructions, in aloo's own words (the real exams' text is not reproduced).
  function coverHtml(ex, lang, pages, noHead) {
    var rtl = lang === 'he', L = LABELS[lang], hasBigO = ex.questions.some(function (q) { return isChoice(q) && q.parts.some(function (p) { return p.options === 'bigO'; }); });
    var rules = rtl ? [
      'מותר להשתמש רק בפונקציות הקלט והפלט <code>printf</code> ו-<code>scanf</code> (ובפונקציות <code>malloc</code> ו-<code>free</code> במקומות שבהם השלד כבר משתמש בהן). אין לקרוא לאף פונקציית ספרייה אחרת. הטיפוס <code>bool</code> מותר, בעזרת <code>stdbool.h</code>.',
      'אסור להגדיר משתנים גלובליים ואסור להשתמש ב-<code>static</code>.',
      'סגנון הקוד נבדק: (א) שמות משמעותיים למשתנים ולפונקציות; (ב) הזחה עקבית; (ג) ערכים קבועים מוגדרים ב-<code>#define</code> ולא כמספרי קסם; (ד) הערות במקומות שבהם הלוגיקה אינה מובנת מאליה; (ה) אין קוד שחוזר על עצמו &mdash; פונקציות עזר מעולות.',
      'לכל שאלה קיבלתם קובץ C עם שלד. יש להשלים רק את הפונקציה הנדרשת (מותר להוסיף פונקציות עזר מעליה). אין לשנות את <code>main</code>, פרט להסרת ההערה מהשורה <code>// printIDontKnow();</code>.',
      'אם אינכם יודעים לפתור שאלה, הסירו את ההערה מ-<code>printIDontKnow();</code> בתחילת <code>main</code> וקבלו 20% מניקוד השאלה. שאלה ריקה מקבלת 0.',
      'כל שאלה נבדקת בעזרת מאות בדיקות נסתרות שמשוות את הפלט המודפס. הפלט צריך להיות זהה בדיוק (בלי רווחים או שורות מיותרות). הדוגמאות בשאלות הן רק חלק קטן מהבדיקות: כתבו גם בדיקות משלכם.',
    ].concat(hasBigO ? ['בשאלת הסיבוכיות בוחרים לכל סעיף אות אחת מטבלת התשובות. כל סעיף שווה חלק שווה מניקוד השאלה.'] : []) : [
      'Only the input/output functions <code>printf</code> and <code>scanf</code> may be used (and <code>malloc</code> / <code>free</code> where the skeleton already uses them). No other library function may be called. The type <code>bool</code> is allowed, through <code>stdbool.h</code>.',
      'Global variables and <code>static</code> are not allowed.',
      'Code style is reviewed: (a) meaningful names for variables and functions; (b) consistent indentation; (c) constants defined with <code>#define</code>, not magic numbers; (d) comments where the logic is not obvious; (e) no repeated code &mdash; helper functions are welcome.',
      'For every question you received a C file with a skeleton. Complete only the required function (helper functions above it are fine). Do not change <code>main</code>, except for uncommenting the line <code>// printIDontKnow();</code>.',
      'If you do not know how to solve a question, uncomment <code>printIDontKnow();</code> at the top of <code>main</code> and get 20% of the question&rsquo;s points. A blank answer gets 0.',
      'Each question is graded by hundreds of hidden tests that compare the printed output. The output must match exactly (no extra spaces or lines). The examples in the questions are only a small part of the tests: write your own tests too.',
    ].concat(hasBigO ? ['In the complexity question, choose one letter from the answer table for every part. Every part is an equal share of the question&rsquo;s points.'] : []);
    if (isBagrut(trackOf(ex.id).key)) {
      // Methods to write (graded on hidden tests) and recursion to trace (multiple choice, nothing to write).
      var hasCode = ex.questions.some(function (q) { return !isChoice(q); }), hasTrace = ex.questions.some(isChoice);
      rules = (hasCode ? (rtl ? [
        'כתבו בשפת C#. מותר להשתמש בפעולות של המחלקות חוליה ותור (Unit4.CollectionsLib) בלי לממש אותן; פעולה אחרת שמשתמשים בה יש לממש.',
        'כתבו את הפעולה הנדרשת (ופעולות עזר אם תרצו) מעל השורה <code>// ---- Given</code>. את מה שמתחתיה (Main והקוד הנתון) אין לשנות: הבדיקה משתמשת תמיד בגרסה המקורית שלו.',
        'כששאלה אוסרת מערך או רשימה מקושרת, פתרון שמשתמש בהם מקבל 0 – כמו בבגרות.',
        'כששאלה דורשת לשמור על התור או על השרשרת, התוכנית הנתונה מדפיסה אותם אחרי הקריאה לפעולה, והבדיקה משווה גם אותם.',
        'כל סעיף נבדק במאות בדיקות נסתרות שמשוות את הפלט. הניקוד הוא החלק היחסי של הבדיקות שעברו.',
      ] : [
        'Write in C#. You may use the operations of the Node and Queue classes (Unit4.CollectionsLib) without writing them; any other method you use, you write.',
        'Write the required method (and helper methods if you like) above the line <code>// ---- Given</code>. Do not change what is below it (Main and the given code): grading always uses the original.',
        'When a question forbids arrays or linked lists, a solution that uses them gets 0, as on the Bagrut.',
        'When a question says the queue or the chain must be kept, the given program prints it after the call and the tests compare it too.',
        'Every part is graded by hundreds of hidden tests that compare the output. The score is the share of tests passed.',
      ]) : [rtl ? 'הקוד בשאלות כתוב בשפת C# ומשתמש בפעולות של המחלקות חוליה ותור (Unit4.CollectionsLib).' : 'The code in the questions is C# and uses the operations of the Node and Queue classes (Unit4.CollectionsLib).'])
        .concat(hasTrace ? [rtl ? 'בשאלת מעקב לא כותבים קוד: עוקבים אחרי הפעולה הנתונה ובוחרים תשובה אחת לכל סעיף. כל סעיף שווה חלק שווה מניקוד השאלה.' :
          'In a trace question you write no code: follow the given method and choose one answer for each part. Every part is an equal share of the question’s points.'] : []);
    }
    // A paper with its own instructions (the physics finals) shows those instead of the C rules.
    var own = rtl ? ex.instructions_he : ex.instructions_en;
    if (Array.isArray(own) && own.length) rules = own.map(function (r) { return esc(r); });
    var pts = ex.questions.map(function (q) { return q.points; }).join(' / ');
    if (isTech(ex)) {
      // The first page of a real paper: the course and its number, the kind of exam, the semester, the time, the rules.
      var c = COURSE_NAME[subjectOf(trackOf(ex.id).key).key], kind = /midterm/.test(trackOf(ex.id).key) ? (rtl ? 'בוחן אמצע' : 'Midterm exam') : (rtl ? 'מבחן מסכם' : 'Final exam');
      return '<article class="paper cover tp" ' + (rtl ? 'dir="rtl" lang="he"' : 'lang="en"') + '>' + (noHead ? '' : paperHead(ex, lang)) +
        '<div class="tp-title"><p class="tp-course">' + (rtl ? c.he : c.en) + ' <bdi dir="ltr">(' + c.code + ')</bdi></p><p class="tp-sem">' + esc(semesterText(ex, lang)) + '</p>' +
        '<p class="tp-kind">' + kind + ' · ' + esc(rtl ? ex.title_he : ex.title_en) + '</p></div>' +
        '<p class="tp-line"><b>' + (rtl ? 'משך המבחן:' : 'Duration:') + '</b> ' + durationText(ex.duration_min, lang) + '.</p>' +
        '<p class="tp-line"><b>' + (rtl ? 'שאלות:' : 'Questions:') + '</b> ' + ex.questions.length + (rtl ? ' (ניקוד: ' : ' (points: ') + '<bdi dir="ltr">' + pts + '</bdi>).</p>' +
        (pages ? '<p class="tp-line">' + (rtl ? 'בדקו שיש ' + pages + ' עמודים (' + qCount(ex.questions.length, true) + ') במבחן, כולל עמוד זה.' : 'Check that this exam has ' + pages + ' pages (' + qCount(ex.questions.length) + '), including this one.') + '</p>' : '') +
        '<h2 class="sec-h">' + (rtl ? 'הנחיות כלליות:' : 'General instructions:') + '</h2><ul class="cover-rules">' + rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        '<p class="cover-luck">' + (rtl ? 'בהצלחה!' : 'Good luck!') + '</p></article>';
    }
    return '<article class="paper cover" ' + (rtl ? 'dir="rtl" lang="he"' : 'lang="en"') + '>' + (noHead ? '' : paperHead(ex, lang)) +
      '<p class="cover-course">' + trackOf(ex.id).course[lang] + '</p><h1>' + esc(rtl ? ex.title_he : ex.title_en) + '</h1>' +
      '<table class="cover-facts"><tbody><tr><th>' + (rtl ? 'משך הבחינה' : 'Duration') + '</th><td>' + durationText(ex.duration_min, lang) + '</td></tr>' +
      '<tr><th>' + (rtl ? 'שאלות' : 'Questions') + '</th><td>' + ex.questions.length + (rtl ? ' (ניקוד: ' : ' (points: ') + '<bdi dir="ltr">' + pts + '</bdi>)</td></tr></tbody></table>' +
      (pages ? '<p class="cover-check">' + (rtl ? 'בדקו שיש ' + pages + ' עמודים (' + qCount(ex.questions.length, true) + ') במבחן.' : 'Check that this exam has ' + pages + ' pages (' + qCount(ex.questions.length) + ').') + '</p>' : '') +
      '<h2 class="sec-h">' + (rtl ? 'הוראות כלליות' : 'General instructions') + '</h2><ol class="cover-rules">' + rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>' +
      '<p class="cover-luck">' + (rtl ? 'בהצלחה!' : 'Good luck!') + '</p></article>';
  }
  // Print view used by tools/build_pdfs.js: cover + one question per page, each in its own table so that the page header repeats.
  function viewPrint(id, lang, pages) {
    document.documentElement.classList.add('print-mode');
    setView('<p class="muted">…</p>', '');
    loadExam(id).then(function (ex) {
      var L = LABELS[lang];
      function sheet(inner) { return '<table class="sheet"><thead><tr><td>' + paperHead(ex, lang) + '</td></tr></thead><tbody><tr><td>' + inner + '</td></tr></tbody></table>'; }
      var last = ex.questions.length - 1;
      $('#view').innerHTML = '<div class="print-doc' + (isTech(ex) ? ' tp-doc' : '') + '" dir="' + (lang === 'he' ? 'rtl' : 'ltr') + '">' + sheet(coverHtml(ex, lang, pages, true)) +
        ex.questions.map(function (q, i) { return sheet(paperHtml(ex, q, lang, false) + (i === last && isTech(ex) ? '<p class="tp-luck">' + (lang === 'he' ? 'בהצלחה!' : 'Good luck!') + '</p>' : '')); }).join('').replace(/ loading="lazy"/g, '') + '</div>';
      document.title = trackOf(id).course[lang] + ' · ' + examNum(id);
      // Ready only once every figure has loaded and decoded, so the PDF layout is the same on every build.
      var imgs = Array.prototype.slice.call($('#view').querySelectorAll('img'));
      Promise.all(imgs.map(function (im) {
        return (im.complete ? Promise.resolve() : new Promise(function (res) { im.addEventListener('load', res); im.addEventListener('error', res); }))
          .then(function () { return im.decode ? im.decode().catch(function () {}) : null; });
      })).then(function () { document.documentElement.dataset.printReady = '1'; });
    });
  }

  // ---------------------------------------------------------------- views: workspace (the editor and Submit; uploads for work done elsewhere)
  function viewWorkspace(id) {
    var sess = getSession(id);
    if (!sess) { location.replace('#' + id); return; }
    setView('<div class="wrap page"><p class="muted">Opening the exam…</p></div>', 'exams');
    Promise.all([loadExam(id), ensureCM()]).then(function (r) {
      var ex = r[0], s = getSession(id);
      if (!s) { location.replace('#' + id); return; }
      if (!sessionFits(s, ex)) {
        // saved for an earlier version of this exam: set it and its drafts aside, and open the exam as it is now
        endSession(id);
        toast('This exam changed since you last opened it. Your saved work for the earlier version was set aside.');
        location.replace('#' + id);
        return;
      }
      s.sig = examSig(ex); saveSession(s);
      buildWorkspace(ex, s);
    }).catch(function (err) {
      setView('<div class="wrap page"><h1>Could not open the exam</h1><p class="muted">' + esc(err.message) + '</p></div>', 'exams');
    });
  }
  function pdfLink(ex, lang) { return 'exams/pdf/' + ex.id + '-' + lang + '.pdf'; }
  // Binary files and anything that is not a C (or, for a Bagrut question, C#) source are refused with a reason before
  // they are read as text.
  function readSource(file, expected) {
    return new Promise(function (resolve, reject) {
      var cs = /\.cs$/i.test(expected), ext = cs ? '.cs' : '.c', lang = cs ? 'C#' : 'C';
      if (!(cs ? /\.cs$/i : /\.c$/i).test(file.name)) { reject(new Error(file.name + ' is not a ' + ext + ' file. Upload your ' + expected + '.')); return; }
      if (file.size > MAX_SRC) { reject(new Error(file.name + ' is ' + Math.round(file.size / 1024) + ' KB; the limit for a ' + lang + ' source file is ' + MAX_SRC / 1024 + ' KB.')); return; }
      var rd = new FileReader();
      rd.onerror = function () { reject(new Error('The browser could not read ' + file.name + '.')); };
      rd.onload = function () {
        var bytes = new Uint8Array(rd.result), text;
        if (bytes.indexOf(0) >= 0) { reject(new Error(file.name + ' is a binary file, not ' + lang + ' source code.')); return; }
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (e) {
          // an older Visual Studio saves a file with Hebrew comments in the Hebrew Windows code page
          try { if (cs) text = new TextDecoder('windows-1255', { fatal: true }).decode(bytes); } catch (e2) { text = null; }
          if (text == null) { reject(new Error(file.name + ' is not a text file (it is not valid UTF-8).')); return; }
        }
        resolve(text);
      };
      rd.readAsArrayBuffer(file);
    });
  }
  // The starter zip: skeletons, example tests, README and the exam PDFs (when the site has them).
  function downloadStarter(ex) {
    Promise.all(['he', 'en'].map(function (l) {
      return fetch(pdfLink(ex, l)).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) { return b ? { name: 'aloo_' + ex.id + '/exam_' + l + '.pdf', bytes: new Uint8Array(b) } : null; }, function () { return null; });
    })).then(function (pdfs) { saveBlob('aloo_' + ex.id + '_starter.zip', makeZip(examFolder(ex).concat(pdfs.filter(Boolean)))); });
  }
  function saveSource(filename, text) {
    if (DL.mode === 'claude') saveBlob(filename.replace(/\.cs?$/, '') + '.zip', makeZip([{ name: filename, text: text }]));
    else saveBlob(filename, new Blob([text], { type: /\.cs$/.test(filename) ? 'text/plain' : 'text/x-csrc' }));
  }

  function buildWorkspace(ex, sess) {
    var id = ex.id, cur = sess.cur >= 1 && sess.cur <= ex.questions.length ? sess.cur : 1, shown = {}, notes = {}, busy = false;   // notes[n]: the last message under the drop zone
    var html = '<div class="ws ws-submit">' +
      '<div class="ws-bar"><a class="btn ghost sm ws-leave" href="#' + (editorTrack(id) ? trackOf(id).hash : id) + '" title="Your answers and submissions are kept">← Leave</a><span class="ttl">' + esc(examLabel(id)) + ' · ' + esc(ex.title_en) + '</span>' +
      '<div class="qtabs" role="tablist" aria-label="Questions">' + ex.questions.map(function (q) {
        return '<button class="qtab" role="tab" type="button" data-q="' + q.n + '" aria-selected="false"><i></i>Q' + q.n + (ex.questions.length > 6 ? '' : ' <span class="muted tnum" style="font-weight:500">' + q.points + '</span>') + '</button>';
      }).join('') + '</div>' +
      '<div class="timer" id="timer" aria-live="off"><small id="timer-lbl">left</small><span id="clock">' + (sess.deadline ? fmtClock(sess.deadline - Date.now()) : 'untimed') + '</span></div>' +
      '<button class="btn primary sm" type="button" id="finish">Finish exam</button></div>' +
      '<div class="ws-mobile-tabs"><button type="button" data-pane="q">Question ↑</button><button type="button" data-pane="sub">' + (ex.questions.every(isChoice) ? 'Answer form ↓' : 'Code &amp; submit ↓') + '</button></div>' +
      '<div class="ws-main"><section class="ws-q" id="qpane"></section><section class="ws-dbg" id="dbgpane" hidden></section><section class="ws-sub" id="subpane">' +
      '<div class="sub-card ed-card"><div class="ws-tools"><span class="fname" id="fname">' + srcName(id, 1) + '</span>' +
      (trackOf(id).key === 'code' ? '<label class="lang-pick"><span class="sr">Language</span><select class="input lang-sel" id="lang-sel" aria-label="Language">' + CODE_LANGS.map(function (l) { return '<option value="' + l + '"' + (l === codeLangOf(id) ? ' selected' : '') + '>' + LANG_META[l].name + '</option>'; }).join('') + '</select></label>' : '') +
      '<button class="btn ghost sm" type="button" id="dl-code" data-dl hidden>Download as ' + srcName(id, 1) + '</button>' +
      '<button class="btn ghost sm" type="button" id="reset">Reset to skeleton</button>' +
      // the two ways to hand in, always side by side: a file from your own IDE, or the editor's code
      '<button class="btn sm dbg-open" type="button" id="debug-ed" hidden title="Step through your code line by line, as in CLion (Shift+F9)">' + BUG_ICON + 'Debug</button>' +
      '<button class="btn sm" type="button" id="upload-ed">Upload file</button><input type="file" id="file-ed" class="sr" tabindex="-1" aria-label="Choose a file to submit">' +
      '<button class="btn hl-btn sm" type="button" id="submit-ed">Submit</button></div>' +
      '<div class="editor-host" id="editor"></div>' +
      (editorTrack(id) ? '<p class="muted drop-note" id="ed-note">Your code is saved in this browser. <b>Submit</b> ' + (isBagrut(trackOf(id).key) ? 'compiles it with the C# compiler in your browser and ' : '') + 'runs the examples and every hidden test. Working in your own IDE? <b>Upload file</b> puts <b id="ed-name">' + srcName(id, 1) + '</b> in the editor and grades it the same way.</p></div>' :
      '<p class="muted drop-note" id="ed-note">Your code is saved in this browser. <b>Submit</b> compiles it and runs the examples (and, in practice mode, the hidden tests); the last submission is graded when you finish. Working in your own IDE? <b>Upload file</b> puts <b id="ed-name">' + srcName(id, 1) + '</b> in the editor and grades it the same way.</p></div>') +
      '<div id="subbody" class="sub-body"></div></section></div></div>' +
      '<div id="reset-confirm" class="overlay" role="dialog" aria-modal="true" aria-labelledby="reset-h" hidden><div class="dialog"><h2 id="reset-h">Reset this question?</h2><p class="muted">Your code for this question is replaced by the original skeleton. Submissions are kept.</p><div class="row"><button class="btn" type="button" id="reset-no">Cancel</button><button class="btn danger" type="button" id="reset-yes">Reset to skeleton</button></div></div></div>';
    setView(html, 'exams');
    // Exam day: only the paper, the timer and the answer panel; the site bar and footer step aside.
    document.documentElement.classList.add('exam-mode');
    onCleanup(function () { document.documentElement.classList.remove('exam-mode'); });
    liveSessions[id] = sess;
    onCleanup(function () { delete liveSessions[id]; });
    // ---- the code editor: one document per question; a typed draft wins over the skeleton, an empty draft is no draft
    var csMode = ex.questions.some(isCs), docs = {}, dbgr = null;
    // alooCode (the 'code' track) can be solved in C or JavaScript: a per-problem choice, default C. Every other track
    // is C or C# only, so isCodeTrack gates all of the language behaviour and nothing else changes.
    var isCodeTrack = trackOf(id).key === 'code';
    var codeLang = codeLangOf(id);
    function jsMode() { return isCodeTrack && codeLang === 'js'; }
    function pyMode() { return isCodeTrack && codeLang === 'py'; }
    function altLang() { return jsMode() || pyMode(); }   // a non-C alooCode language: no C debugger, its own starter
    function starterFor(qq) { return pyMode() ? pyStarter(qq) : jsMode() ? jsStarter(qq) : qq.skeleton; }
    function dkey(n) { return draftKey(id, n) + (isCodeTrack && codeLang !== 'c' ? '.' + codeLang : ''); }
    function edMode() { return csMode ? 'text/x-csharp' : isCodeTrack ? LANG_META[codeLang].cm : 'text/x-csrc'; }
    var editor = makeEditor($('#editor'), '', { mode: edMode(), debug: !csMode, onBp: function () { if (dbgr) dbgr.bpChanged(); }, keys: csMode ? {} : { 'Shift-F9': function () { openDbg(); } } });
    if (csMode) warmCs();
    if (isCodeTrack && codeLang === 'py') warmPy();
    function buildDoc(qq) {
      var saved = store.get(dkey(qq.n), null);
      var fits = altLang() ? true : codeFits(saved, qq);
      var text = typeof saved === 'string' && saved.trim() && fits ? saved : starterFor(qq);
      return editor.cm ? CodeMirror.Doc(text, isCs(qq) ? 'text/x-csharp' : edMode()) : text;
    }
    ex.questions.forEach(function (qq) { docs[qq.n] = buildDoc(qq); });
    var saveTimer = null, loaded = 0;   // loaded: the question whose code is in the editor (none yet: never save the empty start state over a draft)
    editor.onChange(function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { if (loaded) saveDraft(dkey(loaded), editor.get()); }, 400);
    });
    function flushDraft() { clearTimeout(saveTimer); if (loaded) saveDraft(dkey(loaded), editor.get()); }
    function showCode(n) {
      if (loaded) { if (!editor.cm) docs[loaded] = editor.get(); else saveDraft(dkey(loaded), editor.get()); }
      clearTimeout(saveTimer);
      loaded = n;
      if (docs[n] === undefined) return;
      if (editor.cm) editor.swap(docs[n]); else editor.set(docs[n]);
      $('#fname').textContent = expectedName(); $('#ed-name').textContent = expectedName(); $('#dl-code').textContent = 'Download as ' + expectedName();
      setTimeout(function () { editor.refresh(); }, 0);
    }
    function onHide() { if (document.hidden) flushDraft(); }
    window.addEventListener('pagehide', flushDraft);
    document.addEventListener('visibilitychange', onHide);
    onCleanup(function () { window.removeEventListener('pagehide', flushDraft); document.removeEventListener('visibilitychange', onHide); flushDraft(); });
    function curSession() { return getSession(id) || sess; }
    function q() { return ex.questions[cur - 1]; }
    function expectedName() { return srcName(id, cur); }
    function lang() { return prefs.lang === 'en' ? 'en' : 'he'; }

    function paintTabs() {
      $$('.qtab').forEach(function (t) {
        var n = +t.dataset.q, subs = curSession().subs[n] || [], last = subs[subs.length - 1], qx = ex.questions[n - 1];
        t.setAttribute('aria-selected', String(n === cur));
        if (isChoice(qx)) { t.dataset.st = qx.parts.every(function (p, k) { return answerOf(n, k) !== null; }) ? 'ok' : ''; return; }
        t.dataset.st = !last ? '' : !last.compileOk ? 'bad' : last.exPassed === last.exTotal ? 'ok' : 'bad';
      });
    }
    function selectQ(n) {
      if (dbgr && dbgr.active() && n !== cur) dbgr.stop();
      cur = n;
      var s = curSession(); s.cur = n; saveSession(s);
      var choice = isChoice(q());
      $('.ed-card').hidden = choice;
      $('#debug-ed').hidden = choice || isCs(q()) || altLang();
      if (!choice) showCode(n);
      paintTabs(); renderQuestion(); renderSubmit();
    }
    // ---- multiple choice: an answer sheet (every multiple-choice question of the exam, one row per part)
    function answerOf(n, k) { var a = (curSession().answers || {})[n]; return a && typeof a[k] === 'number' ? a[k] : null; }
    function setAnswer(n, k, v) {
      var s = curSession();
      if (s.deadline && s.block && Date.now() > s.deadline) { toast('Time is up. Answers are closed.'); return; }
      s.answers = s.answers || {};
      var row = (s.answers[n] || []).slice(); row[k] = v; s.answers[n] = row;
      saveSession(s); paintTabs(); renderSubmit();
    }
    // The physics papers' answer form, drawn like the real one: numbered rows, an oval per option, a pencil mark.
    function renderForm() {
      var cs = curSession(), l = lang(), rtl = l === 'he';
      var cols = ex.questions.reduce(function (m, qx) { return Math.max(m, qx.parts[0].options.length); }, 0);
      var answered = ex.questions.filter(function (qx) { return answerOf(qx.n, 0) !== null; }).length;
      var h = '<div class="sub-card omr-card"><div class="omr" dir="' + (rtl ? 'rtl' : 'ltr') + '"><div class="omr-head"><div><b>' + (rtl ? 'טופס תשובות' : 'Answer form') + '</b><span>' + esc(semesterText(ex, l)) + '</span></div>' +
        '<div class="omr-tour">' + (rtl ? 'טור' : 'Version') + ' <b>1</b></div></div>' +
        '<p class="omr-note">' + (cs.practice ? (rtl ? 'מצב תרגול: סימון נכון מסומן בירוק, שגוי באדום.' : 'Practice mode: a right mark turns green, a wrong one red.') : (rtl ? 'סמנו תשובה אחת בכל שורה. התשובות נבדקות בסיום המבחן.' : 'Mark one answer per row. Answers are graded when you finish.')) + '</p>' +
        '<table class="omr-grid' + (cols > 8 ? ' omr-wide' : '') + '"><thead><tr><th>' + (rtl ? 'שאלה' : 'Q') + '</th>' + Array.apply(null, Array(cols)).map(function (x, i) { return '<th>' + optLabel(i, l) + '</th>'; }).join('') + '</tr></thead><tbody>';
      ex.questions.forEach(function (qx) {
        var p = qx.parts[0], a = answerOf(qx.n, 0), mark = cs.practice && a !== null ? (isRight(p, a) ? ' ok' : ' bad') : '';
        h += '<tr class="' + (qx.n === cur ? 'cur' : '') + mark + '"><th><button type="button" data-go="' + qx.n + '">' + qx.n + '</button></th>';
        for (var i = 0; i < cols; i++) {
          h += '<td>' + (i < p.options.length ? '<button type="button" class="bubble omr-b' + (a === i ? ' on' : '') + '" aria-pressed="' + (a === i) + '" aria-label="' + (rtl ? 'שאלה ' : 'Question ') + qx.n + ', ' + optLabel(i, l) + '" data-q="' + qx.n + '" data-k="0" data-v="' + i + '">' + optLabel(i, l) + '</button>' : '') + '</td>';
        }
        h += '</tr>';
      });
      h += '</tbody></table><p class="omr-count tnum">' + answered + ' / ' + ex.questions.length + (rtl ? ' נענו' : ' answered') + '</p></div></div>';
      $('#subbody').innerHTML = h;
      $$('#subbody .bubble').forEach(function (b) { b.addEventListener('click', function () { var v = +b.dataset.v; setAnswer(+b.dataset.q, 0, answerOf(+b.dataset.q, 0) === v ? null : v); }); });
      $$('#subbody [data-go]').forEach(function (b) { b.addEventListener('click', function () { if (+b.dataset.go !== cur) selectQ(+b.dataset.go); }); });
    }
    function renderSheet() {
      if (/^physics/.test(trackOf(id).key)) { renderForm(); return; }
      var cs = curSession(), l = lang(), rtl = l === 'he';
      var qs = ex.questions.filter(isChoice);
      var h = '<div class="sub-card sheet-card"><h3>' + (rtl ? 'טופס תשובות' : 'Answer sheet') + '</h3><p class="muted">' + (cs.practice ? (rtl ? 'מצב תרגול: רואים מיד אם התשובה נכונה.' : 'Practice mode: you see at once whether an answer is right.') : (rtl ? 'התשובות נשמרות בדפדפן ונבדקות בסיום המבחן.' : 'Your answers are saved in this browser and graded when you finish.')) + '</p><div class="answer-sheet" dir="' + (rtl ? 'rtl' : 'ltr') + '">';
      qs.forEach(function (qx) {
        qx.parts.forEach(function (p, k) {
          var a = answerOf(qx.n, k), mark = cs.practice && a !== null ? (isRight(p, a) ? ' ok' : ' bad') : '';
          var label = 'Q' + qx.n + (qx.parts.length > 1 ? '.' + (k + 1) : '');
          h += '<div class="sheet-row' + (qx.n === cur ? ' cur' : '') + mark + '"><button type="button" class="sheet-q" data-go="' + qx.n + '">' + label + '</button>';
          if (p.options === 'bigO') {
            h += '<span class="sheet-prompt">' + mathIn(mdInline(rtl ? p.prompt_he : p.prompt_en), qx) + '</span><select class="input sheet-sel" data-q="' + qx.n + '" data-k="' + k + '" aria-label="' + label + '"><option value="">—</option>' +
              BIG_O.map(function (t, i) { return '<option value="' + i + '"' + (a === i ? ' selected' : '') + '>' + String.fromCharCode(97 + i) + '. Θ(' + t.replace(/<sup>/g, '^').replace(/<\/sup>/g, '') + ')</option>'; }).join('') + '</select>';
          } else {
            h += '<span class="bubbles" role="radiogroup" aria-label="' + label + '">' + p.options.map(function (o, i) {
              return '<button type="button" role="radio" aria-checked="' + (a === i) + '" class="bubble' + (a === i ? ' on' : '') + '" data-q="' + qx.n + '" data-k="' + k + '" data-v="' + i + '">' + optLabel(i, l) + '</button>';
            }).join('') + '</span>';
          }
          h += '</div>';
        });
      });
      var answered = qs.reduce(function (a, qx) { return a + qx.parts.filter(function (p, k) { return answerOf(qx.n, k) !== null; }).length; }, 0);
      var parts = qs.reduce(function (a, qx) { return a + qx.parts.length; }, 0);
      h += '</div><p class="muted sheet-count tnum">' + answered + ' / ' + parts + (rtl ? ' נענו' : ' answered') + '</p></div>';
      $('#subbody').innerHTML = h;
      $$('#subbody .bubble').forEach(function (b) { b.addEventListener('click', function () { setAnswer(+b.dataset.q, +b.dataset.k, +b.dataset.v); }); });
      $$('#subbody .sheet-sel').forEach(function (sel) { sel.addEventListener('change', function () { setAnswer(+sel.dataset.q, +sel.dataset.k, sel.value === '' ? null : +sel.value); }); });
      $$('#subbody [data-go]').forEach(function (b) { b.addEventListener('click', function () { if (+b.dataset.go !== cur) selectQ(+b.dataset.go); }); });
      var row = $('#subbody .sheet-row.cur');
      if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    }
    function renderQuestion() {
      var l = lang();
      $('#qpane').innerHTML = '<div class="q-top"><div class="seg" role="group" aria-label="Statement language"><button type="button" data-lang="he" aria-pressed="' + (l === 'he') + '">עברית</button><button type="button" data-lang="en" aria-pressed="' + (l === 'en') + '">English</button></div>' +
        '<button class="btn sm" type="button" id="to-dbg" hidden>' + BUG_ICON + 'Back to the debugger</button>' +
        (onClaude() ? '' : '<a class="btn ghost sm" id="pdf-link" href="' + pdfLink(ex, l) + '" target="_blank" rel="noopener">PDF</a>') + '</div>' + paperHtml(ex, q(), l, true);
      $$('#qpane [data-lang]').forEach(function (b) { b.addEventListener('click', function () { prefs.lang = b.dataset.lang; savePrefs(); renderQuestion(); }); });
      $('#to-dbg').addEventListener('click', function () { qView = false; dbgLayout(); });
      dbgLayout();
    }

    // ---- the submission panel
    function renderSubmit(running) {
      if (isChoice(q())) { renderSheet(); return; }
      var cs = curSession(), subs = cs.subs[cur] || [], rec = null, name = expectedName();
      subs.forEach(function (x) { if (!rec || x.t === shown[cur]) rec = x; });
      var isCode = editorTrack(id), ide = isCs(q());   // ide: a Bagrut answer can also be written in Visual Studio and uploaded
      var drop = '<div class="drop" id="drop"><p>Drop <b>' + name + '</b> here, or</p><button class="btn hl-btn" type="button" id="upload">Upload ' + name + '</button><input type="file" id="file-in" class="sr" accept="' + (ide ? '.cs' : '.c,text/x-csrc') + ',text/plain" aria-label="Choose ' + name + ' to submit"></div>' +
        '<p class="muted drop-note' + (notes[cur] && notes[cur].bad ? ' bad' : '') + '" id="drop-msg" role="status">' + (notes[cur] ? esc(notes[cur].msg) : ide || isCode ? 'Graded exactly like Submit: compiled in your browser, then the examples and every hidden test.' : cs.practice ? 'Practice mode: each submission also runs the hidden tests.' : 'Each submission runs compilation and the examples. Hidden tests are graded when the exam ends. Submit as often as you like: the last submission counts.') + '</p>';
      var h = '<div class="sub-card sub-results" id="results">' + (running || (rec ? '' : '<p class="muted" style="padding:14px">No submission for Q' + cur + ' yet. Press <b>Submit</b> or <b>Upload file</b> above the editor.</p>')) + '</div>';
      if (!isCode) h += '<div class="sub-card sub-alt"><h3>Or upload from your own IDE</h3><p class="muted">Edit in CLion or VS Code with the starter files, then upload ' + name + ' here. Its code goes into the editor and is graded exactly like Submit.</p><div class="row-btns">' +
        '<button class="btn sm" type="button" id="dl-zip" data-dl hidden>Download starter files (.zip)</button><button class="btn sm" type="button" id="dl-one" data-dl hidden>Download ' + name + '</button></div>' + drop + '</div>';
      if (isCode && !ide) h += '<div class="sub-card sub-alt"><h3>Or solve it in your own IDE</h3><p class="muted">Download ' + name + ', write your answer in CLion or VS Code, then upload it with <b>Upload file</b> or drop it here. Its code goes into the editor and is graded exactly like Submit.</p><div class="row-btns">' +
        '<button class="btn sm" type="button" id="dl-one" data-dl hidden>Download ' + name + '</button></div>' + drop + '</div>';
      if (ide) h += '<div class="sub-card ide-card" id="ide"><h3>Solving in Visual Studio?</h3><p class="muted">Download the skeleton, write your answer above the line <code>// ---- Given …</code> (your project needs <code>Unit4.CollectionsLib</code>, as in class), and upload <b>' + name + '</b> here. ' +
        'A ' + name + ' from your own project works too: your class’s methods are graded with the skeleton’s <code>Main</code>.</p>' +
        '<div class="row-btns"><button class="btn sm" type="button" id="dl-one" data-dl hidden>Download the skeleton (' + name + ')</button></div>' + drop + '</div>';
      h += '<div class="sub-card" id="history"></div>';
      $('#subbody').innerHTML = h;
      refreshDl();
      if (!running && rec) {
        $('#results').innerHTML = gradeReportHtml(q(), rec, name, !!cs.practice, { no: subs.indexOf(rec) + 1, count: subs.length, total: practiceTotal(), debug: !isCs(q()) && !altLang() });
        highlightIn($('#results')); mountVizIn($('#results'));
        $$('#results [data-dbg-ex]').forEach(function (b) { b.addEventListener('click', function () { openDbg(+b.dataset.dbgEx); }); });
      }
      renderHistory(subs, cs);
      if ($('#dl-zip')) $('#dl-zip').addEventListener('click', function () { downloadStarter(ex); });
      $('#dl-one').addEventListener('click', function () { saveSource(name, q().skeleton); });
      var input = $('#file-in'), drop = $('#drop');
      $('#upload').addEventListener('click', function () { input.click(); });
      input.addEventListener('change', function () { var f = Array.prototype.slice.call(input.files); input.value = ''; takeFiles(f); });
      ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
      drop.addEventListener('drop', function (e) { takeFiles(e.dataTransfer && e.dataTransfer.files); });
    }
    function renderHistory(subs, cs) {
      var rows = subs.slice().reverse();
      $('#history').innerHTML = '<h3>Submission history</h3>' + (rows.length ? '<div class="table-scroll"><table class="prose sub-table"><thead><tr><th>#</th><th>Submitted</th><th>File</th><th>Compiled</th><th>Examples</th>' + (cs.practice ? '<th>Score</th>' : '') + '<th></th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          return '<tr><td class="tnum">' + (rows.length - i) + '</td><td class="tnum">' + esc(fmtDate(r.t)) + '</td><td><code>' + esc(r.fileName || srcName(id, cur)) + '</code></td><td>' + (r.compileOk ? '<span class="chip pass">yes</span>' : '<span class="chip fail">no</span>') + '</td><td class="tnum">' + (r.compileOk ? r.exPassed + '/' + r.exTotal : '—') + '</td>' +
            (cs.practice ? '<td class="tnum">' + (r.score != null ? r.score.toFixed(1) + ' / ' + q().points.toFixed(1) : '—') + '</td>' : '') +
            '<td class="acts"><button class="btn ghost sm" type="button" data-view="' + r.t + '">Results</button><button class="btn ghost sm" type="button" data-get="' + r.t + '" data-dl hidden>Download</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">Nothing submitted for Q' + cur + ' yet.' + (editorTrack(id) ? '' : ' Your last submission is graded on all hidden tests when the exam ends.') + '</p>');
      refreshDl();
      $$('#history [data-view]').forEach(function (b) { b.addEventListener('click', function () { shown[cur] = +b.dataset.view; renderSubmit(); $('#results').scrollIntoView({ block: 'nearest' }); }); });
      $$('#history [data-get]').forEach(function (b) {
        b.addEventListener('click', function () {
          var r = (curSession().subs[cur] || []).filter(function (x) { return String(x.t) === b.dataset.get; })[0];
          if (r) saveSource(r.fileName || expectedName(), r.code);
        });
      });
    }
    function practiceTotal() {
      var cs = curSession();
      if (!cs.practice) return null;
      return ex.questions.reduce(function (a, qx) { var subs = cs.subs[qx.n] || [], last = subs[subs.length - 1]; return a + (last && last.score != null ? last.score : 0); }, 0);
    }
    // a problem with an upload is also a toast: Upload file sits above the editor, the note under the drop box may be off screen
    function say(msg, bad) { notes[cur] = { msg: msg, bad: !!bad }; var m = $('#drop-msg'); if (m) { m.textContent = msg; m.classList.toggle('bad', !!bad); } if (bad) toast(msg); }
    // ---- a submission = an uploaded file
    function takeFiles(list) {
      if (!list || !list.length) return;
      if (list.length > 1) { say('Upload one file at a time (' + expectedName() + ').', true); return; }
      submitFile(list[0]);
    }
    function submitFile(file) {
      if (busy || finishing) { say('Wait for the current submission to finish.', true); return; }
      var s = curSession();
      if (s.deadline && s.block && Date.now() > s.deadline) { toast('Time is up. Submissions are closed.'); return; }
      var n = cur, qq = q(), fn = expectedName();
      readSource(file, fn).then(function (src) {
        if (busy || finishing) return;
        var note = '';
        if (isCs(qq)) { var p = csPrepare(src, qq.skeleton); if (p.error) { say(p.error, true); return; } src = p.src; note = p.note || ''; }
        busy = true;
        toEditor(n, src);
        say((file.name === fn ? 'Received ' + file.name + '.' : 'Received ' + file.name + '. The file you should submit is called ' + fn + '; it was graded anyway.') + ' Its code is in the editor now (Undo brings back what was there).');
        runSubmission(n, qq, src, file, fn, s, note);
      }, function (err) { say(err.message, true); });
    }
    // An uploaded file's code goes into the editor as the question's draft (Tony, 16 Dec 2026: "when i upload a .c,
    // its code gets pasted in the editor"), exactly as it is graded: a Visual Studio Program.cs as adopted into the
    // skeleton. Undo in the editor brings back what was there. A question not on screen any more gets it as its draft.
    function toEditor(n, src) {
      if (n === loaded) {
        if (dbgr && dbgr.active()) dbgr.stop();
        editor.replace(src);
      } else if (editor.cm && docs[n]) docs[n].setValue(src);
      else docs[n] = src;
      saveDraft(dkey(n), src);
    }
    // note: how the code was read (a Visual Studio file adopted into the skeleton), shown with its results
    function runSubmission(n, qq, src, file, fn, s, note) {
      $('#results').innerHTML = '<div style="padding:16px;display:grid;gap:12px"><b>Grading your code</b><div class="steps" id="steps"><div class="on">Submission received</div><div>Building ' + esc(fn) + '</div><div>Running tests</div><div>Collecting results</div></div><div class="progress"><i id="sub-prog"></i></div></div>';
      var minWait = s.realistic ? 7000 + Math.random() * 5000 : 0, t0 = Date.now();
      function step(k) { $$('#steps div').forEach(function (d, i) { d.className = i < k ? 'done' : i === k ? 'on' : ''; }); }
      var record = { t: Date.now(), code: src, fileName: file.name, size: file.size, compileOk: false, exPassed: 0, exTotal: qq.examples.length, exr: [], rules: [], compileErr: '', error: '' };
      if (note) record.note = note;
      var cs = isCs(qq), js = jsMode(), py = pyMode(), g = py ? pyGrader : js ? jsGrader : graderFor(qq);
      var report = { compile: null, ex: [], hidden: null, rules: py ? pyRulesCheck(src, qq) : js ? jsRulesCheck(src, qq) : cs ? csRulesCheck(src, qq.skeleton, qq) : rulesCheck(src, qq.skeleton, qq) };
      var loopZero = (js || py) ? false : cs ? csZero(src, qq) : !!(qq.no_loops && usesLoop(src, qq.skeleton));
      setTimeout(function () { step(1); if ((cs || py) && !g.warm) { var d = $$('#steps div')[1]; if (d) d.textContent = cs ? 'Loading the C# compiler (the first time takes a few seconds)' : 'Loading Python (the first time downloads it, a few seconds)'; } }, 250);
      pendingSubmit = g.compile((js || py) ? src : cs ? csGraded(src, qq.skeleton) : src, fn).then(function (c) {
        report.compile = c;
        if (!c.ok) return;
        record.compileOk = true;
        step(2);
        var inputs = qq.examples.map(function (e) { return e.input; });
        var hiddenIdx = s.practice ? qq.tests.map(function (t) { return t.i; }) : [];
        var all = inputs.concat(hiddenIdx), done = 0;
        return g.run(c.wasm, all, { budget: Q_BUDGET_MS, onResult: function () { done++; var p = $('#sub-prog'); if (p) p.style.width = (done / all.length * 100) + '%'; } }).then(function (rs) {
          report.ex = qq.examples.map(function (e, i) { return { r: rs[i], v: verdictOf(rs[i], e.output, qq) }; });
          record.exPassed = report.ex.filter(function (x) { return x.v.ok; }).length;
          if (s.practice) {
            var hr = rs.slice(inputs.length), passed = 0, idk = !js && !py && /printIDontKnow/.test(qq.skeleton);
            hr.forEach(function (r, i) { if (verdictOf(r, qq.tests[i].o, qq).ok) passed++; if (!r || normOut(r.out) !== IDK) idk = false; });
            record.hidden = { passed: passed, total: hr.length, idk: idk };
            if (cs && csConstant(hr, qq.tests)) { loopZero = true; report.rules = report.rules.concat([CS_CONST_WARN]); }
            record.score = round1(idk ? qq.points * 0.2 : loopZero ? 0 : qq.points * passed / hr.length);
          }
        });
      }).catch(function (err) { report.error = err.message; }).then(function () {
        record.error = report.error || '';
        record.rules = report.rules;
        record.compileErr = report.compile ? cleanCompilerMsg(report.compile.stderr, fn).slice(0, 3000) : '';
        record.exr = report.ex.map(function (x) { return { ok: x.v.ok, why: x.v.why, out: trunc(x.r && x.r.out || '', 1500) }; });
        if (!record.compileOk && report.compile) record.score = 0;
        step(3);
        return sleep(Math.max(0, minWait - (Date.now() - t0)));
      }).then(function () {
        var s2 = getSession(id) || sess;
        s2.subs[n] = (s2.subs[n] || []).concat([record]).slice(-30);
        saveSession(s2);
        shown[n] = record.t;
        busy = false;
        paintTabs();
        if (cur === n) renderSubmit();
        progRecord(id, editorTrack(id) && s2.practice ? practiceTotal() : null, examSig(ex));
        toast('Q' + n + ' submitted' + (record.compileOk ? ' · examples ' + record.exPassed + '/' + record.exTotal : ' · compilation failed'));
      });
    }

    // ---- chrome: tabs, finish, the bell
    $$('.qtab').forEach(function (t) { t.addEventListener('click', function () { selectQ(+t.dataset.q); }); });
    $$('.ws-mobile-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { $(b.dataset.pane === 'sub' ? '#subpane' : '#qpane').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); });
    });
    $('#finish').addEventListener('click', function () { openFinish(ex); });
    // ---- the debugger: in place of the question on a wide screen (the code stays beside it), under the editor on a phone
    var qView = false, mq = window.matchMedia('(max-width: 860px)');
    function dbgLayout() {
      var on = !!dbgr && dbgr.active(), mobile = mq.matches, host = $('#dbgpane'), card = $('.ed-card');
      if (!host) return;
      if (mobile) { if (host.previousElementSibling !== card) card.parentNode.insertBefore(host, card.nextSibling); }
      else if (host.nextElementSibling !== $('#subpane')) $('.ws-main').insertBefore(host, $('#subpane'));
      host.hidden = !on || (!mobile && qView);
      $('#qpane').hidden = on && !mobile && !qView;
      var back = $('#to-dbg'); if (back) back.hidden = !(on && !mobile && qView);
      setTimeout(function () { editor.refresh(); }, 0);
    }
    function openDbg(example) {
      if (isChoice(q()) || isCs(q()) || altLang()) return;
      if (!dbgr) dbgr = Debugger({
        editor: editor, host: $('#dbgpane'), fname: expectedName,
        inputs: function () { return q().examples.map(function (e, i) { return { label: 'Example ' + (i + 1), input: e.input, output: e.output }; }); },
        extraHead: '<button class="btn ghost sm dbg-qbtn" type="button" data-extra>Question</button>',
        onExtra: function () { qView = true; dbgLayout(); },
        onOpen: function () { qView = false; dbgLayout(); if (mq.matches) $('#dbgpane').scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); },
        onClose: dbgLayout
      });
      flushDraft();
      dbgr.start(typeof example === 'number' ? example : undefined);
    }
    $('#debug-ed').addEventListener('click', function () { openDbg(); });
    if (mq.addEventListener) mq.addEventListener('change', dbgLayout);
    onCleanup(function () { if (mq.removeEventListener) mq.removeEventListener('change', dbgLayout); if (dbgr) dbgr.destroy(); });
    var subEd = $('#submit-ed');
    if (subEd) subEd.addEventListener('click', function () {
      if (isChoice(q())) return;
      if (busy || finishing) { say('Wait for the current submission to finish.', true); toast('Wait for the current submission to finish.'); return; }
      var s0 = curSession();
      if (s0.deadline && s0.block && Date.now() > s0.deadline) { toast('Time is up. Submissions are closed.'); return; }
      var src = editor.get(), fn = expectedName(), size = src.length, note = '';
      saveDraft(dkey(cur), src);
      // a whole Visual Studio file pasted in (no "Given" line) is graded like an uploaded one; failing that, as it is
      if (isCs(q())) { var p = csPrepare(src, q().skeleton); if (!p.error) { src = p.src; note = p.note || ''; } }
      busy = true;
      delete notes[cur];   // the note under the upload box is about uploads
      runSubmission(cur, q(), src, { name: fn, size: size }, fn, curSession(), note);
    });
    // Upload file: a file from the student's own IDE, put in the editor and graded exactly like the editor's code
    var upEd = $('#upload-ed'), fileEd = $('#file-ed');
    upEd.addEventListener('click', function () {
      if (isChoice(q())) return;
      fileEd.accept = isCs(q()) ? '.cs,text/plain' : pyMode() ? '.py,text/x-python,text/plain' : jsMode() ? '.js,text/javascript,text/plain' : '.c,text/x-csrc,text/plain';
      fileEd.click();
    });
    fileEd.addEventListener('change', function () { var f = Array.prototype.slice.call(fileEd.files); fileEd.value = ''; takeFiles(f); });
    $('#dl-code').addEventListener('click', function () { var t = editor.get(); saveDraft(dkey(cur), t); saveSource(expectedName(), t); });
    $('#reset').addEventListener('click', function () { $('#reset-confirm').hidden = false; $('#reset-no').focus(); });
    $('#reset-no').addEventListener('click', function () { $('#reset-confirm').hidden = true; $('#reset').focus(); });
    $('#reset-yes').addEventListener('click', function () {
      if (dbgr && dbgr.active()) dbgr.stop();
      var n = cur, st = starterFor(q()); editor.set(st); saveDraft(dkey(n), st);
      $('#reset-confirm').hidden = true; $('#reset').focus(); toast('Q' + n + (altLang() ? ' reset to the starter' : ' reset to the skeleton'));
    });
    $('#reset-confirm').addEventListener('keydown', function (e) { if (e.key === 'Escape') { this.hidden = true; $('#reset').focus(); } });
    // ---- language switch (alooCode only): save the current draft under its language, load the other language's draft
    function syncLangUi() {
      var rb = $('#reset'); if (rb) rb.textContent = altLang() ? 'Reset to starter' : 'Reset to skeleton';
      var dl = $('#dl-code'); if (dl) dl.textContent = 'Download as ' + expectedName();
      var db = $('#debug-ed'); if (db) db.hidden = isChoice(q()) || isCs(q()) || altLang();
    }
    var langSel = $('#lang-sel');
    if (langSel) langSel.addEventListener('change', function () {
      var nl = this.value;
      if (nl === codeLang || !LANG_META[nl]) return;
      if (busy || finishing) { this.value = codeLang; toast('Wait for the current submission to finish.'); return; }
      if (dbgr && dbgr.active()) dbgr.stop();
      flushDraft();                       // save the current editor under the old language's key
      codeLang = nl; setCodeLang(id, nl);
      if (pyMode()) warmPy();             // start downloading Pyodide now, so the first Submit is quick
      docs[cur] = buildDoc(q());          // the open question, in the new language (its draft, or the starter)
      loaded = 0;                         // so showCode loads without saving the old-language editor over the new doc
      showCode(cur);
      syncLangUi();
      renderSubmit();
      toast('Now solving in ' + LANG_META[nl].name);
    });
    syncLangUi();
    refreshDl();
    var ended = false;
    function tick() {
      var s = getSession(id);
      if (!s || !s.deadline) return;
      var left = s.deadline - Date.now();
      var c = $('#clock'), t = $('#timer');
      if (!c) return;
      c.textContent = fmtClock(left);
      t.classList.toggle('low', left > 0 && left < 5 * 60000);
      t.classList.toggle('over', left <= 0);
      $('#timer-lbl').textContent = left > 0 ? 'left' : 'overtime';
      if (left <= 0 && s.block && !ended) {
        ended = true;
        toast('Time is up. Grading your last submissions.');
        finishExam(ex, true);
      }
    }
    var iv = setInterval(tick, 1000);
    tick();
    onCleanup(function () { clearInterval(iv); });
    selectQ(cur);
  }

  // The results of one submission: header with the score, one row
  // per test (compilation, each example, the hidden tests, code rules), then the submitted code.
  function gradeReportHtml(qq, rec, fn, practice, meta) {
    var n = 1;
    function T(cls, name, right, body, open) {
      var id = 'Test ' + pad2(n++) + ' · ' + name;
      if (!body) return '<div class="test ' + cls + '"><div class="t-row"><i class="bar"></i><span class="t-name">' + esc(id) + '</span><span class="t-pts">' + right + '</span></div></div>';
      return '<details class="test ' + cls + '"' + (open ? ' open' : '') + '><summary><i class="bar"></i><span class="t-name">' + esc(id) + '</span><span class="t-pts">' + right + '</span></summary><div class="t-body">' + body + '</div></details>';
    }
    function card(pts, rows) {
      return '<div class="ag-card ag-flat"><div class="ag-head"><div><h3>Results <span class="muted">· Q' + qq.n + '</span></h3>' +
        '<p class="ag-sub tnum">Submission ' + meta.no + ' of ' + meta.count + ' · ' + esc(fmtDate(rec.t)) + '</p></div><span class="ag-score" title="Question score">' + pts + '</span></div>' + rows + '</div>';
    }
    if (rec.error) return card('—', '<p style="padding:14px" class="cerr">' + esc(rec.error) + '</p>');
    if (rec.compileOk === null || rec.compileOk === undefined || !rec.exr) {
      return card('—', '<p class="muted" style="padding:14px">This code was submitted automatically when the exam ended, so it has no per-test report yet.</p>');
    }
    var parts = [], pts = '';
    if (rec.note) parts.push('<p class="ag-note">' + esc(rec.note) + '</p>');
    if (!rec.compileOk) {
      parts.push(T('fail', 'Compilation', 'failed', '<pre class="cerr">' + compilerHtml(rec.compileErr || 'Compilation failed.', fn, true) + '</pre>', true));
      pts = '0.0 / ' + qq.points.toFixed(1);
    } else {
      parts.push(T('pass', 'Compilation', 'passed', rec.compileErr ? '<div class="io"><span class="io-lbl">Compiler warnings</span><pre>' + compilerHtml(rec.compileErr, fn, true) + '</pre></div>' : '', false));
      rec.exr.forEach(function (x, i) {
        var e = qq.examples[i];
        var body = '<p style="font-size:13.5px">' + (x.ok ? 'Output matches the expected output.' : esc(x.why)) + '</p><div class="io"><span class="io-lbl">Input</span><pre>' + esc(e.args ? e.args.join('\n') : trunc(e.input, 3000)) + '</pre></div>' +
          '<div class="io-pair"><div class="io"><span class="io-lbl">Your output</span><pre>' + (x.out ? (x.ok ? esc(x.out) : diffHtml(x.out, e.output)) : '<span class="muted">(no output)</span>') + '</pre></div><div class="io"><span class="io-lbl">Expected output</span><pre>' + esc(e.output) + '</pre></div></div>';
        if (!x.ok && meta.debug) body += '<p class="t-dbg"><button class="btn sm" type="button" data-dbg-ex="' + i + '">' + BUG_ICON + 'Debug this example</button> <span class="muted">Step through the editor’s code on this input and watch where it goes wrong.</span></p>';
        parts.push(T(x.ok ? 'pass' : 'fail', 'Example ' + (i + 1), x.ok ? 'passed' : 'failed', body, !x.ok));
      });
      if (rec.hidden) {
        var h = rec.hidden, ratio = h.passed / h.total;
        pts = (rec.score != null ? rec.score : 0).toFixed(1) + ' / ' + qq.points.toFixed(1);
        parts.push(T(h.idk ? 'warn' : ratio === 1 ? 'pass' : ratio >= 0.5 ? 'warn' : 'fail', h.idk ? 'Hidden tests · I_dont_know (20%)' : 'Hidden tests', h.passed + ' / ' + h.total + ' passed · ' + pts.split(' / ')[0] + ' pts', '', false));
      } else {
        pts = 'examples ' + rec.exr.filter(function (x) { return x.ok; }).length + ' / ' + rec.exr.length;
        parts.push(T('', 'Hidden tests', 'graded at the end', '', false));
      }
    }
    var rulesName = isCs(qq) ? 'Bagrut rules' : 'Code rules (manual review)';
    if (rec.rules && rec.rules.length) parts.push(T('warn', rulesName, rec.rules.length + ' issue' + (rec.rules.length > 1 ? 's' : ''), '<ul style="margin:0;padding-inline-start:18px;display:grid;gap:4px;font-size:13.5px">' + rec.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>', true));
    else parts.push(T('pass', rulesName, 'no issues', '', false));
    parts.push('<details class="test"><summary><i class="bar"></i><span class="t-name">Submitted code</span><span class="t-pts">' + rec.code.split('\n').length + ' lines</span></summary><div class="t-body">' + codeBlock(rec.code, qq.lang) + '</div></details>');
    // alooCode: the model solution and, when the problem carries one, an animated "how it works" walkthrough.
    if (qq.solution) parts.push('<details class="test ex-reveal"' + (qq.explain ? ' open' : '') + '><summary><i class="bar"></i><span class="t-name">Model solution' + (qq.explain ? ' &amp; how it works' : '') + '</span><span class="t-pts">spoiler</span></summary><div class="t-body">' + codeBlock(qq.solution, qq.lang) + explainHtml(qq) + '</div></details>');
    parts.push('<div class="ag-total"><span>Question ' + qq.n + ' total</span><b class="tnum">' + pts + '</b></div>');
    if (meta.total != null) parts.push('<div class="ag-total"><span>Exam total so far (latest submission of each question, practice mode)</span><b class="tnum">' + meta.total.toFixed(1) + ' / 100</b></div>');
    return card(pts, parts.join(''));
  }

  function openFinish(ex) {
    var id = ex.id, s = getSession(id);
    if (!s) return;
    var rows = ex.questions.map(function (q) {
      var subs = s.subs[q.n] || [];
      return '<div style="display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:6px 0;border-bottom:1px solid var(--line)"><span>Q' + q.n + ' · ' + esc(q.title_en) + '</span>' + (subs.length ? '<span class="chip pass">' + subs.length + ' submission' + (subs.length > 1 ? 's' : '') + '</span>' : '<span class="chip warn">not submitted</span>') + '</div>';
    }).join('');
    var ov = el('<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="fin-h"><div class="dialog"><h2 id="fin-h">Finish the exam?</h2><p class="muted">Your last submission of each question is graded on all hidden tests. A question with no submission scores 0.</p><div>' + rows + '</div>' +
      '<div class="row"><button class="btn" type="button" id="fin-no">Keep working</button><button class="btn primary" type="button" id="fin-yes">Finish and grade</button></div></div></div>');
    document.body.appendChild(ov);
    $('#fin-no', ov).addEventListener('click', function () { ov.remove(); });
    $('#fin-yes', ov).addEventListener('click', function () { ov.remove(); finishExam(ex, false); });
  }

  // One grading run at a time (the Finish button and the bell can race), and it waits for a submission that is
  // still being graded so that submission counts.
  var finishing = false;
  var pendingSubmit = Promise.resolve();
  function finishExam(ex, timeUp) {
    var id = ex.id, s = getSession(id);
    if (!s || finishing) return;
    finishing = true;
    var ov = el('<div class="overlay" role="dialog" aria-modal="true"><div class="dialog"><h2>' + (timeUp ? 'Time is up' : 'Grading') + '</h2><p class="muted" id="g-msg">Compiling your submissions…</p><div class="progress"><i id="g-prog"></i></div><div class="steps" id="g-steps">' +
      ex.questions.map(function (q) { return '<div>Q' + q.n + ' · ' + esc(q.title_en) + '</div>'; }).join('') + '</div></div></div>');
    document.body.appendChild(ov);
    var totalTests = ex.questions.reduce(function (a, q) { return a + q.tests.length; }, 0), doneTests = 0;
    var attempt = { id: Date.now(), exam: id, sig: examSig(ex), startedAt: s.startedAt, finishedAt: Date.now(), allowance: s.allowance, practice: s.practice, timeUp: !!timeUp, total: 0, q: [] };
    var chain = pendingSubmit.catch(function () {}).then(function () { s = getSession(id) || s; });
    ex.questions.forEach(function (q, qi) {
      chain = chain.then(function () {
        $$('#g-steps div', ov).forEach(function (d, i) { d.className = i < qi ? 'done' : i === qi ? 'on' : ''; });
        $('#g-msg', ov).textContent = 'Q' + q.n + ': compiling…';
        var subs = s.subs[q.n] || [], last = subs[subs.length - 1];
        if (isChoice(q)) {
          var picked = (s.answers || {})[q.n] || [];
          var right = q.parts.filter(function (p, k) { return isRight(p, picked[k]); }).length;
          attempt.q.push({ n: q.n, kind: 'choice', points: q.points, score: q.points * right / q.parts.length, passed: right, total: q.parts.length, answers: q.parts.map(function (p, k) { return typeof picked[k] === 'number' ? picked[k] : null; }), submitted: picked.some(function (v) { return typeof v === 'number'; }), compileOk: true, rules: [], fails: [] });
          return;
        }
        var res = { n: q.n, points: q.points, score: 0, passed: 0, total: q.tests.length, idk: false, compileOk: false, compileErr: '', tle: 0, rte: 0, rules: [], code: last ? last.code : null, fails: [], submitted: !!last };
        attempt.q.push(res);
        if (!last) { doneTests += q.tests.length; return; }
        var cs = isCs(q), g = graderFor(q);
        res.rules = cs ? csRulesCheck(last.code, q.skeleton, q) : rulesCheck(last.code, q.skeleton, q);
        res.loops = cs ? csZero(last.code, q) : !!(q.no_loops && usesLoop(last.code, q.skeleton));
        return g.compile(cs ? csGraded(last.code, q.skeleton) : last.code, srcName(id, q.n)).then(function (c) {
          if (!c.ok) { res.compileErr = cleanCompilerMsg(c.stderr, srcName(id, q.n)).slice(0, 4000); doneTests += q.tests.length; return; }
          res.compileOk = true;
          $('#g-msg', ov).textContent = 'Q' + q.n + ': running ' + q.tests.length + ' hidden tests…';
          return g.run(c.wasm, q.tests.map(function (t) { return t.i; }), {
            budget: Q_BUDGET_MS,
            onResult: function () { doneTests++; var p = $('#g-prog', ov); if (p) p.style.width = (doneTests / totalTests * 100) + '%'; }
          }).then(function (rs) {
            var idk = /printIDontKnow/.test(q.skeleton);
            rs.forEach(function (r, k) {
              var v = verdictOf(r, q.tests[k].o, q);
              if (!r || normOut(r.out) !== IDK) idk = false;
              if (v.ok) { res.passed++; return; }
              if (r && r.kind === 'tle') res.tle++;
              if (r && r.kind === 'trap') res.rte++;
              if (res.fails.length < 25) res.fails.push({ k: k, got: trunc(r ? r.out : '', 2000), why: v.why });
            });
            res.idk = idk;
            if (cs && csConstant(rs, q.tests)) { res.loops = true; res.rules = res.rules.concat([CS_CONST_WARN]); }
            res.score = idk ? q.points * 0.2 : res.loops ? 0 : q.points * res.passed / res.total;
            if (idk) res.fails = [];
          });
        }).catch(function (err) { res.compileErr = 'Grader error: ' + err.message; });
      });
    });
    chain.then(function () {
      attempt.total = attempt.q.reduce(function (a, r) { return a + r.score; }, 0);
      var all = store.get('attempts', []);
      all.push(attempt);
      while (all.length > 60) all.shift();
      if (!store.set('attempts', all)) {
        // storage full: drop stored code/failures from older attempts and retry
        all.forEach(function (a, i) { if (i < all.length - 1) a.q.forEach(function (r) { r.fails = []; r.code = null; }); });
        if (!store.set('attempts', all)) unsavedAttempts.push(attempt);
      }
      progRecord(id, attempt.total, attempt.sig);
      endSession(id);
      ov.remove();
      finishing = false;
      location.hash = id + '-r' + attempt.id;
    }).catch(function (err) {
      ov.remove();
      finishing = false;
      toast('Grading failed (' + err.message + '). Your submissions are kept: try Finish again.');
    });
  }

  // ---------------------------------------------------------------- views: results
  // One multiple-choice question on the results page: each part with your answer, the right one, and the explanation.
  function choiceCard(qq, r, ratio) {
    var l = prefs.lang === 'en' ? 'en' : 'he', rtl = l === 'he';
    var show = function (p, v) {
      if (v === null || v === undefined) return '<span class="muted">' + (rtl ? 'לא נענתה' : 'no answer') + '</span>';
      return p.options === 'bigO' ? '<b>' + String.fromCharCode(97 + v) + '</b> Θ(' + BIG_O[v] + ')' : '<b>' + optLabel(v, l) + '.</b> ' + mathIn(mdInline(rtl ? p.options[v].he : p.options[v].en), qq);
    };
    var rows = qq.parts.map(function (p, k) {
      var a = (r.answers || [])[k], ok = isRight(p, a);
      return '<div class="ch-row ' + (ok ? 'ok' : 'bad') + '" dir="' + (rtl ? 'rtl' : 'ltr') + '">' + (qq.parts.length > 1 ? '<div class="ch-prompt">' + mathIn(mdInline(rtl ? p.prompt_he : p.prompt_en), qq) + '</div>' : '') +
        '<div class="io-pair"><div class="io"><span class="io-lbl">' + (rtl ? 'התשובה שלכם' : 'Your answer') + '</span><div class="ch-ans">' + show(p, a) + '</div></div>' +
        '<div class="io"><span class="io-lbl">' + (rtl ? 'התשובה הנכונה' : 'Right answer') + '</span><div class="ch-ans">' + (Array.isArray(p.answer) ? p.answer.map(function (v) { return show(p, v); }).join('<br>') : show(p, p.answer)) + '</div></div></div></div>';
    }).join('');
    var expl = rtl ? qq.explanation_he : qq.explanation_en;
    return '<article class="qcard"><div class="qcard-h"><h3><span class="muted">Q' + r.n + '</span> ' + esc(rtl ? qq.title_he : qq.title_en) + '</h3><div class="sc tnum">' + round1(r.score).toFixed(1) + ' <small>/ ' + r.points + '</small></div></div>' +
      '<div class="meter ' + (ratio >= 0.85 ? '' : ratio >= 0.5 ? 'mid' : 'low') + '"><i data-w="' + (ratio * 100).toFixed(1) + '"></i></div>' +
      '<div class="chips" style="padding-top:12px"><span class="chip ' + (r.passed === r.total ? 'pass' : 'warn') + ' tnum">' + r.passed + ' / ' + r.total + (rtl ? ' נכונות' : ' right') + '</span>' + (r.submitted ? '' : '<span class="chip fail">' + (rtl ? 'לא נענתה' : 'not answered') + '</span>') + '</div>' +
      '<details open><summary>' + (rtl ? 'תשובות' : 'Answers') + '</summary><div class="inner">' + rows + '</div></details>' +
      (expl ? '<details><summary>' + (rtl ? 'פתרון' : 'Solution') + '</summary><div class="inner stmt" dir="' + (rtl ? 'rtl' : 'ltr') + '">' + mathIn(md(expl), qq) + '</div></details>' : '') + '</article>';
  }
  function viewResult(id, aid) {
    var a = allAttempts().filter(function (x) { return x.exam === id && String(x.id) === String(aid); })[0];
    if (!a) { setView('<div class="wrap page"><h1>Result not found</h1><p class="muted" style="margin-top:10px">Results are stored in the browser where you took the exam.</p><p style="margin-top:16px"><a class="btn" href="#' + id + '">Back to the exam</a></p></div>', 'history'); return; }
    setView('<div class="wrap page"><p class="muted">Loading results…</p></div>', 'history');
    loadExam(id).then(function (ex) {
      if (!attemptFits(a, ex)) {
        setView('<div class="wrap page"><a class="btn ghost sm" href="#history">← History</a><h1 style="margin-top:16px">A result for an earlier version</h1>' +
          '<p class="muted" style="margin-top:10px">' + esc(examLabel(id)) + ' changed after you finished it on ' + esc(fmtDate(a.finishedAt)) + ': its questions are not the ones you answered, so the details of this attempt cannot be shown against them. Your total then was <b>' + round1(a.total) + '</b>.</p>' +
          '<p style="margin-top:16px"><a class="btn primary" href="#' + id + '">Open ' + esc(examLabel(id).toLowerCase()) + ' as it is now</a></p></div>', 'history');
        return;
      }
      var total = round1(a.total);
      var verdict = total >= 90 ? 'Exam-ready. Get some sleep tonight.' : total >= 75 ? 'Strong. Fix the edge cases below and you are there.' : total >= 55 ? 'Passing territory. Read the failures, then retake.' : 'Every failed test below is tomorrow’s lesson. Read them, then retake.';
      var used = a.finishedAt - a.startedAt;
      var html = '<div class="wrap page"><a class="btn ghost sm" href="#' + id + '">← ' + esc(examLabel(id)) + '</a>' +
        '<div class="res-top"><div class="gauge"><svg viewBox="0 0 200 200"><circle class="bg" cx="100" cy="100" r="86"/><circle class="fg" id="gauge-fg" cx="100" cy="100" r="86" stroke-dasharray="540.35" stroke-dashoffset="540.35"/></svg><div class="val"><b id="score-num">0</b><span>of 100</span></div></div>' +
        '<div style="display:grid;gap:10px;min-width:0"><span class="eyebrow">' + esc(examLabel(id)) + ' · ' + esc(ex.title_en) + (a.practice ? ' · practice mode' : '') + '</span><p class="verdict">' + esc(verdict) + '</p>' +
        '<p class="muted">Finished ' + esc(fmtDate(a.finishedAt)) + ' · time used ' + esc(fmtClock(used).replace(/^\+/, '')) + (a.allowance ? ' of ' + fmtMin(a.allowance) : '') + (a.timeUp ? ' · stopped at the bell' : '') + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px"><a class="btn primary" href="#' + id + '">Retake this exam</a><a class="btn" href="#' + trackOf(id).hash + '">Try another exam</a></div></div></div>' +
        '<div class="qres">' + a.q.map(function (r) {
          var qq = ex.questions[r.n - 1], ratio = r.points ? r.score / r.points : 0;
          if (isChoice(qq)) return choiceCard(qq, r, ratio);
          var chips = [];
          if (!r.submitted) chips.push('<span class="chip fail">no submission</span>');
          else if (!r.compileOk) chips.push('<span class="chip fail">compilation failed</span>');
          else {
            chips.push('<span class="chip ' + (r.passed === r.total ? 'pass' : 'warn') + ' tnum">hidden ' + r.passed + ' / ' + r.total + '</span>');
            if (r.idk) chips.push('<span class="chip hl">I_dont_know · 20%</span>');
            if (r.loops && !r.idk) chips.push('<span class="chip fail">' + (isCs(qq) ? 'Bagrut rule · 0' : 'loop in a recursion-only question · 0') + '</span>');
            if (r.tle) chips.push('<span class="chip fail tnum">' + r.tle + ' timeouts</span>');
            if (r.rte) chips.push('<span class="chip fail tnum">' + r.rte + ' runtime errors</span>');
          }
          if (r.rules && r.rules.length) chips.push('<span class="chip warn">' + r.rules.length + ' rule issue' + (r.rules.length > 1 ? 's' : '') + '</span>');
          var fails = (r.fails || []).map(function (f) {
            var t = qq.tests[f.k];
            if (!t) return '';
            var part = null;
            return '<div class="fail-item"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b style="font-size:13.5px">' + (part ? 'Part ' + t.i + ' · ' + esc(part.en) : 'Hidden test #' + (f.k + 1)) + '</b><span class="chip fail">' + esc(f.why) + '</span></div>' +
              (part ? '' : '<div class="io"><span class="io-lbl">Input</span><pre>' + esc(trunc(t.i, 1500)) + '</pre></div>') +
              '<div class="io-pair"><div class="io"><span class="io-lbl">Your output</span><pre>' + (f.got ? diffHtml(f.got, t.o) : '<span class="muted">(no output)</span>') + '</pre></div><div class="io"><span class="io-lbl">Expected</span><pre>' + esc(trunc(t.o, 1500)) + '</pre></div></div></div>';
          }).join('');
          var failCount = r.compileOk ? r.total - r.passed : 0;
          return '<article class="qcard"><div class="qcard-h"><h3><span class="muted">Q' + r.n + '</span> ' + esc(qq.title_en) + '</h3><div class="sc tnum">' + round1(r.score).toFixed(1) + ' <small>/ ' + r.points + '</small></div></div>' +
            '<div class="meter ' + (ratio >= 0.85 ? '' : ratio >= 0.5 ? 'mid' : 'low') + '"><i data-w="' + (ratio * 100).toFixed(1) + '"></i></div>' +
            '<div class="chips" style="padding-top:12px">' + chips.join('') + '</div>' +
            (r.compileErr ? '<details open><summary>Compiler output</summary><div class="inner"><pre class="cerr" style="margin:0">' + esc(r.compileErr) + '</pre></div></details>' : '') +
            (r.rules && r.rules.length ? '<details><summary>Code rules</summary><div class="inner"><ul style="margin:0;padding-inline-start:18px;display:grid;gap:4px;font-size:14px">' + r.rules.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>' : '') +
            (failCount && !r.idk ? '<details><summary>Failed hidden tests (' + failCount + (failCount > (r.fails || []).length ? ', first ' + (r.fails || []).length + ' shown' : '') + ')</summary><div class="inner fails">' + (fails || '<p class="muted">Details were trimmed to save space in your browser.</p>') + '</div></details>' : '') +
            (r.code ? '<details><summary>Your submitted code</summary><div class="inner">' + codeBlock(r.code, qq.lang) + '</div></details>' : '') +
            (qq.solution ? '<details><summary>Model solution</summary><div class="inner">' + codeBlock(qq.solution, qq.lang) + '</div></details>' + explainHtml(qq) : '<p class="held">The model solution is published after the homework\'s deadline' + (ex.solutions_after ? ' (' + esc(new Date(ex.solutions_after + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })) + ')' : '') + '.</p>') + '</article>';
        }).join('') + '</div></div>';
      setView(html, 'history');
      // animate
      var fg = $('#gauge-fg'), num = $('#score-num'), C = 540.35;
      var target = Math.max(0, Math.min(100, total));
      requestAnimationFrame(function () {
        fg.style.strokeDashoffset = String(C * (1 - target / 100));
        $$('.meter i').forEach(function (m) { m.style.width = m.dataset.w + '%'; });
      });
      if (reduced()) num.textContent = String(total);
      else {
        var t0 = performance.now();
        (function frame(now) {
          var p = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
          num.textContent = String(round1(target * e));
          if (p < 1) requestAnimationFrame(frame); else num.textContent = String(total);
        })(t0);
      }
      if (total >= 75) ringLogo();
    });
  }

  // ---------------------------------------------------------------- views: playground
  var PLAY_DEFAULT = '#include <stdio.h>\n#include <stdbool.h>\n\n#define MAX_N 100\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) {\n        return 1;\n    }\n    int arr[MAX_N];\n    int sum = 0;\n    for (int i = 0; i < n; i++) {\n        scanf("%d", &arr[i]);\n        sum += arr[i];\n    }\n    printf("sum = %d\\n", sum);\n    return 0;\n}\n';
  function viewPlayground() {
    setView('<div class="wrap page"><span class="eyebrow">Scratchpad</span><h1 style="margin-top:8px">C compiler</h1><p class="muted" style="margin-top:10px;max-width:62ch">A full C compiler running in your browser (WebAssembly). Write any program, give it input, run it. Same compiler and runtime as the exam autograder.</p>' +
      '<div class="pg-split" id="pg-split"><div class="panel" style="padding:0;overflow:hidden"><div class="ws-tools"><span class="fname">main.c</span><label class="btn ghost sm">Load file<input type="file" accept=".c,.txt,text/plain" id="pg-file" class="sr"></label><button class="btn ghost sm" type="button" id="pg-copy">Copy</button>' +
      '<button class="btn sm dbg-open" type="button" id="pg-debug" title="Step through the program line by line, as in CLion (Shift+F9)">' + BUG_ICON + 'Debug</button><button class="btn hl-btn sm" type="button" id="pg-run">Run <kbd>⌘↵</kbd></button></div>' +
      '<div class="editor-host" id="pg-editor" style="height:min(56dvh,520px)"></div>' +
      '<div class="console" style="border-top:1px solid var(--line)"><div class="io"><span class="io-lbl">Input (stdin)</span><textarea class="input" id="pg-in" aria-label="Program input (stdin)" rows="5" spellcheck="false">4\n3 1 4 1</textarea></div><div class="io" id="pg-out"><span class="io-lbl">Output</span><pre class="muted">Press Run.</pre></div></div></div>' +
      '<div class="panel pg-dbg" id="pg-dbg" hidden></div></div>' +
      '<p class="muted pg-tip">New to the debugger? Click a line number to put a breakpoint there (a red dot), press <b>Debug</b>, then press <kbd>Space</kbd> (or <kbd>→</kbd>) to step over line by line and watch the variables change. <kbd>↓</kbd> steps into a call, <kbd>↑</kbd> steps out, <kbd>←</kbd> goes back, <kbd>R</kbd> resumes, <kbd>Esc</kbd> stops. <a href="#how">How it works</a></p></div>', 'playground');
    ensureCM().then(function () {
    if (!$('#pg-editor')) return;   // the student already left this page
    var dbgr = null;
    var ed = makeEditor($('#pg-editor'), store.get('playground', PLAY_DEFAULT), { keys: { 'Cmd-Enter': run, 'Ctrl-Enter': run, 'Shift-F9': debug }, debug: true, onBp: function () { if (dbgr) dbgr.bpChanged(); } });
    function debug() {
      if (!dbgr) dbgr = Debugger({
        editor: ed, host: $('#pg-dbg'), fname: function () { return 'main.c'; }, getInput: function () { return $('#pg-in').value; },
        onOpen: function () { $('#pg-split').classList.add('on'); setTimeout(function () { ed.refresh(); }, 0); },
        onClose: function () { $('#pg-split').classList.remove('on'); setTimeout(function () { ed.refresh(); }, 0); }
      });
      saveDraft('playground', ed.get());
      dbgr.start();
    }
    $('#pg-debug').addEventListener('click', debug);
    onCleanup(function () { if (dbgr) dbgr.destroy(); });
    var t = null;
    ed.onChange(function () { clearTimeout(t); t = setTimeout(function () { saveDraft('playground', ed.get()); }, 400); });
    var busy = false;
    function run() {
      if (busy) return; busy = true;
      var out = $('#pg-out');
      out.innerHTML = '<span class="io-lbl">Output</span><pre class="muted">Compiling…</pre>';
      grader.compile(ed.get(), 'main.c').then(function (c) {
        ed.markErrors(c.ok ? [] : errLines(c.stderr, 'main.c'));
        if (!c.ok) { out.innerHTML = '<span class="io-lbl">Compiler</span><pre class="cerr">' + compilerHtml(c.stderr, 'main.c') + '</pre>'; return; }
        return grader.run(c.wasm, [$('#pg-in').value], { tl: RUN_TL_MS }).then(function (rs) {
          var r = rs[0], status = runStatus(r);
          out.innerHTML = '<span class="io-lbl">Output</span><pre>' + (r.out ? esc(r.out) : '<span class="muted">(no output)</span>') + '</pre>' + (r.err ? '<pre class="cerr">' + esc(r.err) + '</pre>' : '') + '<span class="run-meta">' + esc(status) + (r.ms != null ? ' · ' + r.ms.toFixed(1) + ' ms' : '') + ' · compiled in ' + c.ms.toFixed(0) + ' ms</span>';
        });
      }).catch(function (err) { out.innerHTML = '<span class="io-lbl">Error</span><pre class="cerr">' + esc(err.message) + '</pre>'; })
        .then(function () { busy = false; wire(out); });
    }
    function wire(root) { wireLineLinks(root, function (n) { ed.gotoLine(n); }); }
    $('#pg-run').addEventListener('click', run);
    $('#pg-copy').addEventListener('click', function () { copyText(ed.get(), 'main.c'); });
    $('#pg-file').addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return;
      this.value = '';
      if (f.size > MAX_SRC) { toast(f.name + ' is ' + Math.round(f.size / 1024) + ' KB, too large for a C source file (the limit is ' + MAX_SRC / 1024 + ' KB).'); return; }
      var rd = new FileReader(); rd.onload = function () { ed.set(String(rd.result)); toast('Loaded ' + f.name); }; rd.readAsText(f);
    });
    function savePlayground() { clearTimeout(t); saveDraft('playground', ed.get()); }
    window.addEventListener('pagehide', savePlayground);
    onCleanup(function () { window.removeEventListener('pagehide', savePlayground); savePlayground(); });
    });
  }

  // ---------------------------------------------------------------- views: history
  // The card next to the home page's headline: streak, solved, recent weeks, and what to do next.
  function nextUp(idx) {
    var live = store.keys().map(function (k) { var m = k.match(new RegExp('^aloo\\.session\\.(' + EXAM_RE + ')$')); return m && m[1]; }).filter(function (id) {
      return id && idx.exams.some(function (e) { return e.id === id; });
    })[0];
    if (live) return { id: live, href: '#' + live + '-live', label: 'Continue where you left off' };
    var code = idx.exams.filter(function (e) { return trackOf(e.id).key === 'code' && bestFor(e.id) !== 100; }).sort(function (a, b) { return a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1); })[0];
    if (code) return { id: code.id, href: '#' + code.id, label: (bestFor(code.id) !== null ? 'Finish this one' : 'Up next') + ' · ' + levelName(code.id, code.difficulty) };
    return { id: FIRST_EXAM, href: '#' + FIRST_EXAM, label: 'Start with a warm-up' };
  }
  function paintToday() {
    var box = $('#today');
    if (!box) return;
    var p = progGet(), st = streaks(p), solved = Object.keys(p.best).filter(function (id) { return progBest(id) === 100; }).length;
    var u = acct.user;
    box.innerHTML = '<div class="today-h"><h2>' + (u ? esc(u.name.split(' ')[0]) + '’s practice' : 'Your practice') + '</h2><a href="#progress">See progress →</a></div>' +
      '<div class="nums"><div><b>' + st.cur + '</b><span>day streak</span></div><div><b id="today-solved">' + solved + '</b><span>solved</span></div><div><b>' + activeDays(p, 7) + '/7</b><span>days this week</span></div></div>' +
      heatHtml(p, 26) +
      '<a class="next" id="next-up" href="#' + FIRST_EXAM + '"><small>Start with a warm-up</small><b>Loading…</b><span class="go" aria-hidden="true">→</span></a>' +
      (acctEnabled() && !u ? '<p class="today-note">Saved in this browser. <button class="link" type="button" id="today-signin">Sign in</button> to keep it on every device.</p>' : '');
    var si = $('#today-signin');
    if (si) si.addEventListener('click', function () { openAccount(); });
    loadIndex().then(function (idx) {
      var n = nextUp(idx), e = idx.exams.filter(function (x) { return x.id === n.id; })[0], a = $('#next-up'), sv = $('#today-solved');
      if (!a) return;
      if (sv) sv.textContent = idx.exams.filter(function (x) { return bestFor(x.id) === 100; }).length;
      a.href = n.href;
      a.innerHTML = '<small>' + esc(n.label) + '</small><b>' + esc(e ? examLabel(e.id) + ' · ' + e.title_en : examLabel(n.id)) + '</b><span class="go" aria-hidden="true">→</span>';
    }).catch(function () { /* the shelf below says so */ });
  }

  // ---------------------------------------------------------------- views: progress (was History)
  function viewProgress(keepScroll) {
    var y = window.scrollY, p = progGet(), st = streaks(p), all = allAttempts().reverse(), u = acct.user, cx = p.cx;
    var cxCard = (cx && cx.runs) ? '<section class="panel cx-prog"><div class="cx-prog-row"><div><h2>Complexity drill</h2>' +
      '<p class="muted pg-sub" style="margin:4px 0 0">Best ' + Math.round(cx.bestPct) + '% \u00b7 ' + cx.runs + ' run' + (cx.runs === 1 ? '' : 's') + '</p></div>' +
      '<a class="btn primary sm" href="#complexity">Practice</a></div></section>' : '';
    var banner = !acctEnabled() ? '<p class="muted">Saved in this browser only. Nothing is sent anywhere.</p>' :
      u ? '<div class="acct-banner">' + avatarHtml(u) + '<span class="acct-text"><b>' + esc(u.name) + '</b> · <span id="acct-sync">' + esc(syncText()) + '</span></span><button class="btn sm" type="button" id="pg-acct">Account</button></div>' :
      '<div class="acct-banner"><span>Your progress is saved in this browser. Sign in to keep it on every device and never lose a streak.</span><button class="btn primary sm" type="button" id="pg-acct">Sign in</button></div>';
    setView('<div class="wrap page progress-page"><h1>Your progress</h1><div style="margin-top:14px">' + banner + '</div>' +
      '<section class="pg-top"><div class="panel pg-streak"><div class="nums">' +
        '<div><b>' + st.cur + '</b><span>day streak</span></div><div><b>' + st.best + '</b><span>longest streak</span></div>' +
        '<div><b>' + activeDays(p, 30) + '</b><span>active days, last 30</span></div><div><b id="pg-solved">·</b><span>solved</span></div></div>' +
        '<div class="pg-heat">' + heatHtml(p, 52) + '<div class="heat-legend"><span>Less</span><i class="heat-i"></i><i class="heat-i" data-l="1"></i><i class="heat-i" data-l="2"></i><i class="heat-i" data-l="3"></i><i class="heat-i" data-l="4"></i><span>More</span></div></div></div></section>' + cxCard +
      '<section class="pg-grid"><div class="panel"><h2>By track</h2><div class="tracks" id="pg-tracks"><p class="muted">Loading…</p></div></div>' +
      '<div class="panel"><h2>Topics</h2><p class="muted pg-sub">Problems and exam questions you have solved, by topic.</p><div class="topics" id="pg-topics"><p class="muted">Loading…</p></div></div></section>' +
      '<section class="panel pg-recent"><h2>Finished exams</h2>' +
      (all.length ? '<div class="table-scroll"><table class="prose" style="margin:0"><thead><tr><th>Finished</th><th>Exam</th><th>Mode</th><th>Questions</th><th>Total</th><th></th></tr></thead><tbody>' +
        all.map(function (a) {
          return '<tr><td class="tnum">' + esc(fmtDate(a.finishedAt)) + '</td><td>' + esc(examLabel(a.exam)) + '</td><td>' + (a.practice ? 'practice' : a.allowance ? fmtMin(a.allowance) + ' h' : 'untimed') + '</td>' +
            '<td class="tnum">' + a.q.map(function (r) { return round1(r.score); }).join(' · ') + '</td>' +
            '<td class="tnum"><b>' + round1(a.total) + '</b></td><td><a class="btn ghost sm" href="#' + esc(a.exam) + '-r' + esc(a.id) + '">Open</a></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="muted">No finished exams in this browser yet. Problems you solve count above as soon as they pass.</p><p style="margin-top:12px"><a class="btn primary" href="#' + FIRST_EXAM + '">Start with a warm-up</a></p>') + '</section></div>', 'progress');
    if (keepScroll) window.scrollTo(0, y);
    var hw = $('.pg-heat .heat-wrap');
    if (hw) hw.scrollLeft = hw.scrollWidth;
    var b = $('#pg-acct');
    if (b) b.addEventListener('click', function () { openAccount(); });
    loadIndex().then(function (idx) {
      var solvedAll = idx.exams.filter(function (e) { return bestFor(e.id) === 100; }).length;
      $('#pg-solved').textContent = solvedAll;
      $('#pg-tracks').innerHTML = TRACK_KEYS.map(function (k) {
        var mine = idx.exams.filter(function (e) { return trackOf(e.id).key === k; });
        if (!mine.length) return '';
        var bests = mine.map(function (e) { return bestFor(e.id); }), tried = bests.filter(function (x) { return x !== null; }), solved = tried.filter(function (x) { return x === 100; }).length;
        var avg = tried.length ? Math.round(tried.reduce(function (a, x) { return a + x; }, 0) / tried.length) : null;
        var t = TRACKS[k], subj = subjectOf(k);
        return '<a class="trk" href="#' + t.hash + '"><span class="trk-n"><b>' + esc(t.key === 'code' ? 'alooCode' : t.name) + '</b><small>' + esc(subj.name) + '</small></span>' +
          '<span class="trk-bar" role="img" aria-label="' + solved + ' solved and ' + (tried.length - solved) + ' tried of ' + mine.length + '"><i class="s" style="width:' + (solved / mine.length * 100).toFixed(1) + '%"></i><i class="t" style="width:' + ((tried.length - solved) / mine.length * 100).toFixed(1) + '%"></i></span>' +
          '<span class="trk-c tnum">' + solved + ' / ' + mine.length + (avg !== null ? '<small>avg best ' + avg + '</small>' : '<small>not started</small>') + '</span></a>';
      }).join('') || '<p class="muted">No exams yet.</p>';
      var topics = {};
      idx.exams.forEach(function (e) {
        if (subjectOf(trackOf(e.id).key).key === 'physics') return;
        var done = bestFor(e.id) === 100;
        e.questions.forEach(function (q) { (q.topics || []).forEach(function (tp) { var x = topics[tp] || (topics[tp] = { n: 0, s: 0 }); x.n++; if (done) x.s++; }); });
      });
      var list = Object.keys(topics).map(function (k) { return { k: k, n: topics[k].n, s: topics[k].s }; }).filter(function (x) { return x.n >= 3; })
        .sort(function (a, b) { return b.s - a.s || b.n - a.n; }).slice(0, 14);
      $('#pg-topics').innerHTML = list.map(function (x) {
        return '<div class="topic"><span class="topic-k">' + esc(x.k) + '</span><span class="topic-bar"><i style="width:' + (x.s / x.n * 100).toFixed(1) + '%"></i></span><span class="topic-c tnum">' + x.s + ' / ' + x.n + '</span></div>';
      }).join('');
    }).catch(function (err) { $('#pg-tracks').innerHTML = '<p class="muted">The exam list did not load (' + esc(err.message) + ').</p>'; });
  }

  // ---------------------------------------------------------------- views: info + legal
  var UPDATED = '14 December 2026';
  // ---------------------------------------------------------------- complexity drill (multiple-choice Θ practice)
  // Practice snippets written for aloo (not the graded homework). Answers are indices into BIG_O. Convention, stated
  // in the intro: allocating a block is Θ(1) time and Θ(size) space, and memory that is never freed keeps piling up.
  var COMPLEXITY_DRILL = [
    { code: 'int sum = 0;\nfor (int i = 0; i < n; i++)\n    sum += arr[i];',
      time: { opts: [0, 6, 7, 10], ans: 6 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'One pass over n elements is \u0398(n) time. Only a few scalar variables are used, so \u0398(1) space.' },
    { code: 'int sum = 0;\nfor (int i = 0; i < n; i++)\n    for (int j = 0; j < n; j++)\n        sum += i * j;',
      time: { opts: [6, 7, 10, 14], ans: 10 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'Two nested loops of n each run n\u00b7n times \u2192 \u0398(n\u00b2) time. No extra memory \u2192 \u0398(1) space.' },
    { code: 'int sum = 0;\nfor (int i = n; i > 0; i /= 2)\n    sum += i;',
      time: { opts: [0, 2, 6, 10], ans: 2 }, space: { opts: [0, 2, 6], ans: 0 },
      why: 'i halves every step, so the loop runs about log\u2082n times \u2192 \u0398(log n) time, \u0398(1) space.' },
    { code: 'int c = 0;\nfor (int i = 0; i < n; i++)\n    for (int j = 0; j < i; j++)\n        c++;',
      time: { opts: [6, 7, 10, 14], ans: 10 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'The inner loop runs 0+1+\u2026+(n\u22121) = n(n\u22121)/2 times \u2192 \u0398(n\u00b2) time, \u0398(1) space.' },
    { code: 'int a = 0, b = 0;\nfor (int i = 0; i < n; i++) a += i;\nfor (int j = 0; j < n; j++) b += j;',
      time: { opts: [0, 6, 7, 10], ans: 6 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'Two loops one after another are n + n = \u0398(n), not multiplied. \u0398(1) space.' },
    { code: 'int c = 0;\nfor (int i = 0; i < n; i++)\n    for (int j = 1; j < n; j *= 2)\n        c++;',
      time: { opts: [2, 6, 7, 10], ans: 7 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'Outer loop n times, inner loop log n times (j doubles) \u2192 \u0398(n log n). \u0398(1) space.' },
    { code: 'int *a = malloc(n * sizeof(int));\nfor (int i = 0; i < n; i++)\n    a[i] = i;\nfree(a);',
      time: { opts: [0, 6, 7, 10], ans: 6 }, space: { opts: [0, 2, 6, 10], ans: 6 },
      why: 'One loop over n \u2192 \u0398(n) time. One block of n ints is alive \u2192 \u0398(n) space.' },
    { code: 'for (int i = 0; i < n; i++) {\n    int *a = malloc(n * sizeof(int));  // never freed\n    a[0] = i;\n}',
      time: { opts: [6, 7, 10, 14], ans: 6 }, space: { opts: [0, 6, 10, 14], ans: 10 },
      why: 'n iterations, \u0398(1) work each \u2192 \u0398(n) time. Each of the n blocks (size n) is never freed, so they pile up \u2192 \u0398(n\u00b2) space.' },
    { code: 'for (int i = 0; i < n; i++) {\n    int *a = malloc(n * sizeof(int));\n    a[0] = i;\n    free(a);\n}',
      time: { opts: [0, 6, 10], ans: 6 }, space: { opts: [0, 2, 6, 10], ans: 6 },
      why: 'n iterations \u2192 \u0398(n) time. Each block is freed before the next malloc, so at most one block (size n) is alive \u2192 \u0398(n) space.' },
    { code: 'int f(int n) {\n    if (n == 0) return 0;\n    return 1 + f(n - 1);\n}',
      time: { opts: [0, 2, 6, 10], ans: 6 }, space: { opts: [0, 2, 6, 10], ans: 6 },
      why: 'n nested calls \u2192 \u0398(n) time. The call stack is n frames deep before it unwinds \u2192 \u0398(n) space.' },
    { code: 'int f(int n) {\n    if (n <= 1) return 1;\n    return f(n / 2) + f(n / 2);\n}',
      time: { opts: [2, 6, 7, 10], ans: 6 }, space: { opts: [0, 2, 6, 10], ans: 2 },
      why: 'T(n)=2T(n/2)+\u0398(1) \u2192 \u0398(n) calls in total. But the stack only goes log n deep at a time \u2192 \u0398(log n) space.' },
    { code: 'int c = 0;\nfor (int i = 1; i < n; i *= 2)\n    for (int j = 0; j < i; j++)\n        c++;',
      time: { opts: [0, 6, 7, 10], ans: 6 }, space: { opts: [0, 6, 10], ans: 0 },
      why: 'Inner work is 1+2+4+\u2026 which sums to \u0398(n) (a geometric series), not n log n. \u0398(1) space.' }
  ];
  function viewComplexity() {
    function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var items = shuf(COMPLEXITY_DRILL), i = 0, score = 0, done = 0;
    setView('<div class="wrap page cx">' +
      '<span class="eyebrow">Practice</span><h1 style="margin-top:8px">Complexity drill</h1>' +
      '<p class="cx-intro">Read each snippet and choose its <b>time</b> and <b>space</b> complexity, written as \u0398(\u00b7). ' +
      'Convention: allocating a block is \u0398(1) time and \u0398(size) space, and memory that is never freed keeps taking space (so it can pile up). ' +
      'You get feedback right after each answer.</p>' +
      '<div class="cx-stage" id="cx-stage"></div></div>', 'complexity');
    render();
    function optsHtml(kind, part) {
      return '<div class="cx-group"><div class="cx-lbl">' + (kind === 'time' ? 'Time' : 'Space') + ' complexity</div>' +
        '<div class="cx-opts" role="radiogroup" aria-label="' + kind + ' complexity">' +
        shuf(part.opts).map(function (idx) {
          return '<button type="button" class="cx-opt" data-kind="' + kind + '" data-v="' + idx + '" aria-pressed="false">\u0398(' + BIG_O[idx] + ')</button>';
        }).join('') + '</div></div>';
    }
    function render() {
      if (i >= items.length) return summary();
      var it = items[i], stage = $('#cx-stage');
      stage.classList.remove('locked');
      stage.innerHTML =
        '<div class="cx-top"><span class="cx-count">Question ' + (i + 1) + ' of ' + items.length + '</span>' +
        '<span class="cx-score">Score ' + score + ' / ' + done + '</span></div>' +
        codeBlock(it.code, 'c') + optsHtml('time', it.time) + optsHtml('space', it.space) +
        '<div class="cx-actions"><button type="button" class="btn primary" id="cx-check" disabled>Check</button>' +
        '<button type="button" class="btn" id="cx-next" hidden>' + (i + 1 < items.length ? 'Next question' : 'See results') + '</button></div>' +
        '<div class="cx-why" id="cx-why" hidden></div>';
      highlightIn(stage);
      var pick = { time: null, space: null };
      $$('.cx-opt', stage).forEach(function (b) {
        b.addEventListener('click', function () {
          if (stage.classList.contains('locked')) return;
          var k = b.dataset.kind;
          $$('.cx-opt[data-kind="' + k + '"]', stage).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
          b.classList.add('sel'); b.setAttribute('aria-pressed', 'true');
          pick[k] = +b.dataset.v;
          $('#cx-check').disabled = (pick.time === null || pick.space === null);
        });
      });
      $('#cx-check').addEventListener('click', function () {
        if (pick.time === null || pick.space === null) return;
        stage.classList.add('locked');
        var tOk = pick.time === it.time.ans, sOk = pick.space === it.space.ans;
        mark('time', it.time, pick.time); mark('space', it.space, pick.space);
        done++; if (tOk && sOk) score++;
        var why = $('#cx-why');
        why.hidden = false;
        why.innerHTML = '<p class="cx-verdict ' + (tOk && sOk ? 'ok' : 'no') + '">' + (tOk && sOk ? 'Correct' : (tOk || sOk ? 'Half right' : 'Not quite')) + '</p>' +
          '<p>Time: <b>\u0398(' + BIG_O[it.time.ans] + ')</b> \u00b7 Space: <b>\u0398(' + BIG_O[it.space.ans] + ')</b></p><p>' + it.why + '</p>';
        $('#cx-check').hidden = true;
        var nx = $('#cx-next'); nx.hidden = false; nx.focus();
      });
      $('#cx-next').addEventListener('click', function () { i++; render(); });
      function mark(kind, part, picked) {
        $$('.cx-opt[data-kind="' + kind + '"]', stage).forEach(function (x) {
          var v = +x.dataset.v;
          if (v === part.ans) x.classList.add('right');
          if (v === picked && v !== part.ans) x.classList.add('wrong');
          x.disabled = true;
        });
      }
    }
    function summary() {
      progRecordDrill(score, items.length);
      var stage = $('#cx-stage'), pct = Math.round(100 * score / items.length);
      stage.innerHTML = '<div class="cx-summary"><h2>' + score + ' / ' + items.length + ' fully correct</h2>' +
        '<p class="prose">' + (pct >= 80 ? 'Strong \u2014 you have the patterns down.' : pct >= 50 ? 'Good progress. Review the ones you missed and go again.' : 'Keep at it \u2014 the explanations show the reasoning for each.') + '</p>' +
        '<button type="button" class="btn primary" id="cx-again">Shuffle and try again</button></div>';
      $('#cx-again').addEventListener('click', function () { items = shuf(COMPLEXITY_DRILL); i = 0; score = 0; done = 0; render(); });
    }
  }
  function legal(title, eyebrow, body) {
    setView('<div class="wrap page"><span class="eyebrow">' + esc(eyebrow) + '</span><h1 style="margin-top:8px">' + esc(title) + '</h1><div class="prose">' + body + '</div></div>', '');
  }
  function viewHow() {
    legal('How grading works', 'Grading', '' +
      '<p>Every question is graded the way the course grades its exams: you get a C skeleton, implement one function, and a grader compares what your program prints with the expected output on many hidden inputs. Write in the editor and press <b>Submit</b>, or press <b>Upload file</b> next to it to hand in a file from your own IDE (or drop it on the box under the results): its code goes into the editor, and both are graded the same way, on every question.</p>' +
      '<h2>When you submit</h2><ul><li><b>Compilation.</b> Your code is compiled by a real C compiler (xcc, compiled to WebAssembly) inside your browser. Errors link to the line.</li><li><b>Examples.</b> The examples from the question run, and on a failure you see your output next to the expected one, with the first differing character marked.</li><li><b>Code rules.</b> A static check flags library calls other than printf/scanf, global or static variables, and a changed <code>main</code>. In the real exam these lose points in the manual review, so here they are warnings.</li><li><b>Hidden tests</b> stay hidden until you finish, as on exam day. Turn on practice mode to see the hidden score after each submission.</li></ul>' +
      '<h2>When you finish (or the bell rings)</h2><ul><li>Your <b>last submission</b> of each question runs on all of its hidden tests (about 200 per question).</li><li>Score per question = points × passed ÷ total.</li><li>A program that prints exactly <code>I_dont_know</code> on every test gets <b>20%</b> of the question, like uncommenting <code>printIDontKnow()</code> in the real exam.</li><li>Each hidden test has a ' + TEST_TL_MS / 1000 + '-second limit and each question gets ' + Q_BUDGET_MS / 1000 + ' seconds in total. Infinite loops are stopped and counted as failed; once a question\u2019s budget is spent, its remaining tests count as timeouts.</li><li>Output is compared exactly, except that trailing spaces and trailing newlines are ignored.</li><li><b>Homework</b> is compared the way Gradescope compares it: byte for byte, trailing spaces and newlines included (a missing last newline only where the set allows it), and <code>main</code> must return 0.</li></ul>' +
      '<h2>Finals, interviews, alooCode, predicted exams and physics</h2><ul><li><b>Finals</b> have four questions and three hours. Question 1 is the complexity question, answered on an answer sheet: for every part you pick one letter from the answer table, and every part is an equal share of its points. A recursion-only question gives 0 to a submission that uses a loop, as the course does.</li><li><b>Interview rounds</b> have two problems and 45 minutes. Each problem shows the companies candidates report it at; that comes from public reports, not from the companies.</li><li><b>alooCode</b> is a list of single problems by level (Easy, Medium, Hard) and topic, like LeetCode. A problem opens in the editor; <b>Submit</b> runs its examples and every hidden test, as often as you like, and a solved problem gets a tick.</li><li><b>Predicted exams</b> are built on the surviving skeletons of a midterm whose questions we did not have. When a question says the array must not be changed, a change is flagged like the other code rules, because the output cannot show it.</li><li><b>Physics 1M finals</b> are the real Technion multiple-choice papers: you mark one option per question on the answer sheet, and the score is the share of right answers. Your answers stay in this browser; the solutions open on the results page.</li><li><b>Course quizzes</b> are the course\'s weekly multiple-choice quizzes in its own Hebrew, one per topic. A question that asks you to mark every true statement has one true-or-false line per statement, each worth its share. The exercises from the same weeks are alooCode problems marked <b>From the course</b>.</li><li>Every question names its source: Claude (written for aloo), Technion (a past exam, retold), Bagrut 899381 (a past Bagrut paper, retold) or LeetCode (a well-known problem, retold).</li></ul>' +
      '<h2>Bagrut CS (C#)</h2><ul><li>Bagrut questions are in <b>C#</b> with the course\u2019s <code>Unit4.CollectionsLib</code> classes (<code>Node&lt;T&gt;</code>, <code>Queue&lt;T&gt;</code>, <code>Stack&lt;T&gt;</code>). A question opens in the editor with the method header as the paper prints it; you write above the line <code>' + esc(CS_GIVEN) + '</code>. Below it are <code>Main</code>, which reads a test and prints the result, and any method the question gives you (like <code>Size</code>).</li>' +
      '<li><b>Submit</b> compiles your code with the real C# compiler (Roslyn, from .NET 8) running in your browser, then runs the examples and about 200 hidden tests. The first submission loads the compiler (about 8 MB, once; your browser keeps it).</li>' +
      '<li><b>Solving in Visual Studio?</b> Under the results, download the skeleton as <code>Program.cs</code>, write your answer in a project that references <code>Unit4.CollectionsLib</code> (as in class), and upload the file: it goes into the editor and is graded exactly like Submit. A <code>Program.cs</code> from your own project works too (its namespace, its <code>Main</code> and the usings Visual Studio adds don\u2019t matter): your class\u2019s methods are graded with the skeleton\u2019s <code>Main</code> and the methods the question gives, and the report shows the exact code graded. The file is read in your browser and never sent anywhere.</li>' +
      '<li>Grading always uses the original given code: a change below the line does not count.</li>' +
      '<li>A broken rule costs the whole question, as on the paper: a question that forbids arrays and linked lists gives 0 to code that uses <code>[]</code>, a <code>List</code> or <code>Node</code>.</li>' +
      '<li><b>Recursion is traced, not written.</b> A trace question prints a recursive method and asks, part by part, what a call returns, what the chain or queue is after it, what the method does or its complexity; you choose one answer per part on the answer sheet, and each part is an equal share of the points.</li>' +
      '<li>Two tabs: <b>Practice</b> holds questions written for aloo, and <b>Bagrut papers</b> holds questions retold from real papers, each with its sitting and question number.</li>' +
      '<li>When a question says the queue or the chain must be kept, the program prints it after your method returns, so a changed structure fails the test.</li>' +
      '<li>The skeleton as given, and an answer that prints the same result on every test while the tests expect different results (like <code>return false;</code>), get 0.</li>' +
      '<li>When a question demands a time complexity (like O(N)), some hidden tests are big enough that a slower solution runs out of time on them and loses them.</li>' +
      '<li>Levels 1 (warm-up) and 2 build up to level 3, the level of a Bagrut question; level 4 is harder than the paper. Level 3 is calibrated on the Ministry of Education\u2019s papers from 2016 to 2024, and a question marked \u201cBagrut 899381, adapted\u201d retells one of them.</li></ul>' +
      '<h2>Debugging your code</h2><p>Every C question, and the C compiler page, has a <b>Debug</b> button next to Submit. It runs your program once on the input you choose (one of the question\u2019s examples, or your own) and lets you walk through that run line by line, forwards and backwards. The controls and keys are CLion\u2019s, the IDE the course uses:</p>' +
      '<ul><li><b>Easy keys.</b> Once the debugger is open you can drive it with the keys that make sense: <kbd>Space</kbd>, <kbd>Enter</kbd> or <kbd>→</kbd> step over, <kbd>↓</kbd> step into, <kbd>↑</kbd> step out, <kbd>←</kbd> step back, <kbd>R</kbd> resume, <kbd>C</kbd> run to the cursor, <kbd>Esc</kbd> stops. The CLion function keys (F7/F8/F9…) still work too.</li>' +
      '<li><b>Breakpoints.</b> Click a line number: a red dot. Debug stops at the first one the program reaches; <b>Resume</b> (<kbd>R</kbd> or F9) runs on to the next. Ctrl+F8 toggles one on the cursor\u2019s line.</li>' +
      '<li><b>Step over</b> (<kbd>Space</kbd>/F8) runs the highlighted line, calls included. <b>Step into</b> (<kbd>↓</kbd>/F7) goes inside the function the line calls. <b>Step out</b> (<kbd>↑</kbd>/Shift+F8) finishes the function and shows what it returned. <b>Back</b> (<kbd>←</kbd>/Shift+F7) and the slider go back in time, which CLion cannot. <kbd>C</kbd> or Alt+F9 runs to the cursor; <kbd>Esc</kbd> or Ctrl+F2 stops.</li>' +
      '<li><b>Variables</b> are drawn like the memory diagrams in class: one box per call on the stack (the running call on top, its callers waiting under it), arrays as rows of numbered cells with the index variables (<code>i</code>, <code>j</code>) under their cell, pointers as arrows (<code>\u2192 arr[2]</code>), linked lists as chains of nodes, and the heap with every block <code>malloc</code> gave. A value that changed on the last step is highlighted; a local that was never given a value is marked <b>not set</b> (it holds garbage).</li>' +
      '<li><b>Trace table</b> (\u05d8\u05d1\u05dc\u05ea \u05de\u05e2\u05e7\u05d1): every line the current call ran, with the variables after it, as you would fill one in on paper. <b>Call tree</b> (\u05e2\u05e5 \u05e7\u05e8\u05d9\u05d0\u05d5\u05ea): every call with its arguments and its return value; for recursion this is the recursion tree.</li>' +
      '<li>It points out what the course warns about: an index outside the array, a pointer to a freed block or to a local of a function that returned (dangling), a second <code>free</code> of the same block, memory never freed (a leak), a non-void function that ends without <code>return</code>, and a runtime error on the line where it happened.</li>' +
      '<li>The program you step through is your program, compiled by the same compiler as Submit and run once: the debugger records every step and every value as it runs, and only then shows them. If the same program prints something else when run without the debugger, it says so: that is almost always undefined behaviour (an uninitialized variable or an index out of bounds).</li>' +
      '<li>It follows the first 100,000 steps. A run that goes on longer (an infinite loop, or a large input) stops there: step back to see what repeats, or debug a smaller input.</li></ul>' +
      '<h2>How the tests were made</h2><p>Every question has a model solution, a test generator that starts with hand-written edge cases, and a set of deliberately buggy solutions (off-by-one, overflow, wrong tie-breaking…). The build checks that each buggy version fails at least one hidden test, and that the model solution gives the same output under gcc (with AddressSanitizer and UBSan) and under the in-browser compiler.</p>' +
      '<h2>Differences from gcc you should know</h2><ul><li><b>Complexity is not measured.</b> When a question asks for <code>O(n)</code> time or <code>O(1)</code> memory, the autograder only checks the answers: the hidden tests have at most a few thousand elements, so a slower solution can still pass them. The real course would deduct for it in the manual review, so write the efficient version.</li><li><code>long</code> is 32 bits here (WebAssembly). Use <code>long long</code> for 64-bit values, as the course does.</li><li>Dereferencing <code>NULL</code> does not crash in WebAssembly; it reads memory address 0. Out-of-bounds array access also rarely crashes. Do not rely on a crash to find these bugs.</li><li>Division by zero and runaway recursion are reported as runtime errors.</li></ul>');
  }
  // Which host serves this page decides what the Privacy page says about hosting.
  function onClaude() { return !!(window.claude && typeof window.claude.use === 'function'); }
  // The native iOS/Mac wrapper (aloo-app) tags its WKWebView user agent so we can switch
  // Google/GitHub sign-in to a full-page redirect there. A popup can't complete inside the
  // wrapper: its OAuth popup is a separate WKWebView that can't postMessage back to the opener.
  function inAppWrapper() { try { return / alooApp\//.test(navigator.userAgent || ''); } catch (e) { return false; } }
  function fontsItem() {
    return onClaude() ?
      '<li><b>Fonts.</b> Typefaces load from Google Fonts, which receives your IP address and browser details when fonts are requested. See <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google’s Privacy Policy</a>.</li>' :
      '<li><b>Fonts.</b> Typefaces are served by this site itself; no font request goes to Google.</li>';
  }
  function hostingItem() {
    return onClaude() ?
      '<li><b>Hosting.</b> This page is served by claude.ai (Anthropic) as a published Artifact. Like any web host, Anthropic may process technical data such as your IP address and browser type to deliver the page, under <a href="https://www.anthropic.com/legal/privacy" target="_blank" rel="noopener">Anthropic’s Privacy Policy</a>.</li>' :
      '<li><b>Hosting.</b> This site is served by GitHub Pages (GitHub, Inc.). Like any web host, GitHub may process technical data such as your IP address and browser type to deliver the page, under the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Privacy Statement</a>.</li>';
  }
  function viewPrivacy() {
    // accounts switched off (src/firebase-web.json "accounts": false, or on claude.ai): the policy says only what is true now
    var A = acctEnabled();
    legal('Privacy Policy', 'Last updated ' + UPDATED, '' +
      '<p>aloo (“we”) is a free tool for practising computer science. This policy explains what happens to your information when you use it. The short version: your code never leaves your device' + (A ? '; if you choose to sign in, your progress (not your code) is kept in your account.' : ', and aloo collects nothing.') + '</p>' +
      '<h2>Without an account</h2><p>aloo collects nothing. It has no analytics and no advertising, and the C and C# compilers and the grader run entirely inside your browser.</p>' +
      (A ? '<h2>With an account (optional)</h2><p>You can sign in with Google, GitHub or an email and password to keep your progress on every device. Accounts are run on Google Firebase (Firebase Authentication and Cloud Firestore, stored in Google’s Tel Aviv region). Your account keeps:</p><ul>' +
      '<li>your name, email address and profile picture, as your sign-in provider gives them (or as you type them);</li><li>your progress: the best score for each problem and exam you have tried (with the date) and how many graded runs you did on each day, for up to 400 days.</li></ul>' +
      '<p>It does not keep your code, your submissions, your answers or anything else from your browser. Only you can read or change your progress; the developer can see that an account exists and the data above, and uses it only to run aloo. Delete your account at any time from the account menu: your progress there is deleted with it. Firebase processes sign-in data under <a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener">Firebase’s privacy terms</a> and the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a>; if you sign in with GitHub, the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Privacy Statement</a> applies to that step.</p>' :
        '<h2>Accounts</h2><p>There are no accounts yet: your progress is kept in this browser only. Before sign-in is switched on, this page will say what an account keeps.</p>') +
      '<h2>What stays on your device</h2><p>To keep your work between visits, aloo saves the following in your browser’s local storage, on your device only:</p><ul><li>the code in the Compiler page;</li><li>an exam in progress (start time, settings, and the files you uploaded as submissions);</li><li>finished attempts (scores, failed test numbers, your submitted files);</li><li>your progress (best scores and days practised), so the progress page works without an account;</li><li>your preferences (statement language, theme' + (A ? ', whether you were signed in' : '') + ');</li>' + (A ? '<li>if you sign in, the sign-in session that Firebase keeps (an IndexedDB database named <code>firebaseLocalStorageDb</code>).</li>' : '') + '<li>a cached copy of the compiled C compiler (an IndexedDB database named <code>aloo-cc</code>), so that repeat visits start faster. It holds no personal data.</li></ul><p>The C# compiler for Bagrut questions (about 8 MB) is downloaded from this site the first time you submit one, and kept only in your browser\u2019s ordinary download cache, like any other file of the site.</p><p>We cannot see, read or recover this data. You can delete it at any time on the <a href="#cookies">Cookies &amp; storage</a> page, or by clearing your browser’s site data.</p>' +
      '<h2>Hosting and third parties</h2><ul>' + hostingItem() + '' + fontsItem() + '' + (A ? '<li><b>Editor and sign-in scripts.</b> The code editor (CodeMirror) and, when you open the sign-in window, Firebase’s sign-in library load from cdnjs, operated by Cloudflare.' : '<li><b>Editor script.</b> The code editor (CodeMirror) loads from cdnjs, operated by Cloudflare.') + ' See <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare’s Privacy Policy</a>.</li></ul>' +
      '<h2>Children</h2><p>aloo is meant for high-school and university students.' + (A ? ' Do not create an account if you are under 13; without an account aloo collects nothing from anyone.' : ' It collects nothing from anyone.') + '</p>' +
      '<h2>Changes</h2><p>If this policy changes, the date at the top changes too. Material changes will be noted on the home page.</p>' +
      '<h2>Contact</h2><p>Questions about privacy: open an issue or message the developer on <a href="' + esc(DEV.github) + '" target="_blank" rel="noopener">GitHub</a>.</p>');
  }
  function viewTerms() {
    legal('Terms of Use', 'Last updated ' + UPDATED, '' +
      '<p>By using aloo you agree to these terms. If you do not agree, please do not use the site.</p>' +
      '<h2>What aloo is</h2><p>aloo is an independent, free practice tool. It is <b>not affiliated with, endorsed by or connected to</b> the Technion – Israel Institute of Technology, its Faculty of Computer Science, Gradescope or Turnitin, or Graderscoop. Course numbers are mentioned only to describe what the practice material is for.</p>' +
      '<h2>Practice only</h2><ul><li>Scores on aloo are estimates produced by automated tests. They are not official grades and do not predict your grade in any course.</li><li>Every question names its source. Questions marked “Claude” were written for aloo. Questions marked “Technion” retell questions from past Technion final exams that students practise with; they are rewritten, not copied. Questions marked “Bagrut 899381” retell questions from past Israeli Bagrut papers in computer science, which the Ministry of Education publishes; they are rewritten, not copied, and aloo is not connected to the Ministry. Questions marked “LeetCode” retell well-known interview problems in aloo’s own words, and the companies shown are the ones candidates commonly report, not official information. Predicted exams are informed guesses. None of them is a leaked or unpublished exam question.</li><li>Do not use aloo, or any other unauthorised aid, during a real exam. Follow your course’s academic-integrity rules.</li></ul>' +
      (acctEnabled() ? '<h2>Accounts</h2><p>An account is optional and free. Keep your password to yourself; you are responsible for what happens under your account. You can delete it at any time. Accounts that abuse the service may be removed.</p>' : '') +
      '<h2>Acceptable use</h2><p>Use aloo for learning. Do not try to disrupt the site, overload the host, or use it to run code meant to harm others. Code you run executes inside your own browser sandbox.</p>' +
      '<h2>Content and licences</h2><ul><li>Exam questions, tests, solutions and site design © 2026 ' + esc(DEV.name) + '. You may use them for personal study and share links to the site.</li><li>The in-browser C compiler is <a href="https://github.com/tyfkda/xcc" target="_blank" rel="noopener">xcc</a> by tyfkda, used under the MIT License. The in-browser C# compiler is <a href="https://github.com/dotnet/roslyn" target="_blank" rel="noopener">Roslyn</a> on the <a href="https://github.com/dotnet/runtime" target="_blank" rel="noopener">.NET runtime</a>, both by the .NET Foundation and used under the MIT License. The editor is <a href="https://codemirror.net/5/" target="_blank" rel="noopener">CodeMirror 5</a>, MIT License.</li><li>Code you write is yours.</li></ul>' +
      '<h2>No warranty</h2><p>aloo is provided “as is”, without warranties of any kind. Tests or solutions may contain mistakes; if you find one, please report it on GitHub. To the extent permitted by law, the developer is not liable for any loss arising from your use of the site, including lost work stored in your browser.</p>' +
      '<h2>Changes</h2><p>These terms may be updated; the date above shows the latest version. Continuing to use aloo after a change means you accept the updated terms.</p>');
  }
  function viewCookies() {
    var keys = store.keys();
    legal('Cookies & storage', 'Last updated ' + UPDATED, '' +
      '<p><b>aloo sets no cookies.</b> It does not use tracking pixels, analytics or advertising identifiers.' + (acctEnabled() ? ' If you sign in, the sign-in window is served by Firebase (Google) and Google or GitHub, which may use their own cookies for that step.' : '') + '</p>' +
      '<h2>Local storage</h2><p>aloo uses your browser’s local storage, which is not sent to any server, to remember your work:</p>' +
      '<div class="table-scroll"><table><thead><tr><th>Key</th><th>Purpose</th><th>Kept until</th></tr></thead><tbody>' +
      '<tr><td><code>aloo.session.*</code></td><td>An exam in progress: timer, settings, the files you uploaded</td><td>You finish or discard the exam</td></tr>' +
      '<tr><td><code>aloo.draft.*</code></td><td>Your code for each exam question, as you type it in the exam editor</td><td>You finish or discard the exam</td></tr>' +
      '<tr><td><code>aloo.attempts</code></td><td>Finished attempts and scores (last 60)</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo.progress</code></td><td>Your best score per problem and exam, and graded runs per day (last 400 days)' + (acctEnabled() ? '; synced to your account if you sign in' : '') + '</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo.playground</code></td><td>Code in the C compiler page</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo.prefs</code></td><td>Statement language, theme' + (acctEnabled() ? ', and whether you were signed in' : '') + '</td><td>You clear it</td></tr>' +
      (acctEnabled() ? '<tr><td><code>firebaseLocalStorageDb</code> (IndexedDB)</td><td>Only if you sign in: your sign-in session, kept by Firebase</td><td>You sign out</td></tr>' : '') +
      '<tr><td><code>aloo-cc</code> (IndexedDB)</td><td>The compiled C compiler, cached so the next visit starts faster (no personal data)</td><td>The compiler is updated, or you clear it</td></tr></tbody></table></div>' +
      '<h2>Third parties</h2><p>' + (onClaude() ? 'The host (claude.ai) may use its own cookies to serve and secure the page, under its own policies.' : 'GitHub Pages, which hosts this site, sets no cookies on its pages.') + ' ' + (onClaude() ? 'Google Fonts and cdnjs' : 'cdnjs (the code editor script)') + ' serve files only; see the <a href="#privacy">Privacy Policy</a>.</p>' +
      '<h2>Delete your data</h2><p>This browser currently holds <b class="tnum" id="key-count">' + keys.length + '</b> aloo item' + (keys.length === 1 ? '' : 's') + '.</p><p><button class="btn danger" type="button" id="wipe">Delete all aloo data in this browser</button></p><div id="wipe-confirm" hidden><p>This deletes your drafts, exams in progress, history and progress in this browser, and signs you out. Progress already synced to an account stays there (delete the account from the account menu). It cannot be undone.</p><p style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn danger" type="button" id="wipe-yes">Delete everything</button><button class="btn" type="button" id="wipe-no">Cancel</button></p></div>');
    $('#wipe').addEventListener('click', function () { $('#wipe-confirm').hidden = false; });
    $('#wipe-no').addEventListener('click', function () { $('#wipe-confirm').hidden = true; });
    $('#wipe-yes').addEventListener('click', function () { store.clear(); try { indexedDB.deleteDatabase('aloo-cc'); } catch (e) { /* ignore */ } prefs = { lang: 'he' }; progCache = null; if (acct.user && window.firebase) window.firebase.auth().signOut(); $('#key-count').textContent = '0'; $('#wipe-confirm').hidden = true; toast('All aloo data deleted from this browser'); });
  }

  // ---------------------------------------------------------------- accounts (optional)
  // Signing in keeps progress (best scores and days practised, never code) on every device. Firebase Auth (Google, GitHub,
  // email and password) loads from cdnjs, pinned with SRI, only when someone opens the sign-in dialog or was signed in
  // before. Progress is one Firestore document per person, users/{uid}, read and written through the REST API with the
  // person's ID token; firestore.rules lets only its owner touch it. Not offered inside the claude.ai artifact.
  // A NEW password needs 8 characters. Signing in has no minimum on purpose, so accounts made with the old 6-character rule still work.
  var MIN_NEW_PASSWORD = 8;
  var FB_BASE = 'vendor/firebase/13.5.0/';
  var FB_PARTS = [['firebase-app-compat.js'], ['firebase-auth-compat.js']];
  var acct = { user: null, loading: null, syncing: false, again: false, syncedAt: 0, error: '', timer: null };
  // "accounts": false in src/firebase-web.json hides sign-in until the providers are on in the Firebase console.
  function acctEnabled() { return !onClaude() && !!(FIREBASE && FIREBASE.apiKey) && FIREBASE.accounts !== false; }
  function loadFirebase() {
    if (acct.loading) return acct.loading;
    acct.loading = loadScript(FB_PARTS[0], FB_BASE).then(function () { return loadScript(FB_PARTS[1], FB_BASE); }).then(function () {
      if (!window.firebase || !window.firebase.auth) throw new Error('the sign-in service did not load');
      if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE);
      // Keep the session across visits (this is the SDK default, but set it explicitly so it never
      // falls back to session-only). A rejection (e.g. IndexedDB blocked) must not stop sign-in restore.
      try { window.firebase.auth().setPersistence(window.firebase.auth.Auth.Persistence.LOCAL).catch(function () {}); } catch (e) { /* older SDK */ }
      // Complete a sign-in that came back from a full-page redirect (used inside the native wrapper).
      // onAuthStateChanged also fires, but this surfaces any redirect error and clears the pending state.
      try { window.firebase.auth().getRedirectResult().then(function (r) { if (r && r.user) setUser(r.user); }, function (e) { if (e && e.code && e.code !== 'auth/no-auth-event') acct.error = (e && e.message) || ''; }); } catch (e) { /* older SDK */ }
      return new Promise(function (resolve) {
        var first = true;
        window.firebase.auth().onAuthStateChanged(function (u) { setUser(u); if (first) { first = false; resolve(); } });
      });
    });
    acct.loading.catch(function () { acct.loading = null; });
    return acct.loading;
  }
  function safePhoto(url) { return /^https:\/\/(lh3\.googleusercontent\.com|avatars\.githubusercontent\.com)\/[\w\-./=?&%~]+$/.test(url || '') ? url : ''; }
  function providerName(u) {
    var p = u.providerData && u.providerData[0] && u.providerData[0].providerId;
    return p === 'google.com' ? 'Google' : p === 'github.com' ? 'GitHub' : 'email';
  }
  function setUser(u) {
    acct.user = u ? { uid: u.uid, name: String(u.displayName || (u.email ? u.email.split('@')[0] : 'You')).slice(0, 60), email: u.email || '', photo: safePhoto(u.photoURL), via: providerName(u) } : null;
    if (!!u !== !!prefs.acct) { prefs.acct = !!u; savePrefs(); }
    acct.error = '';
    paintAcct();
    if (u) acctSync(); else progressChanged();
  }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || '?'; }
  function avatarHtml(u, big) {
    return '<span class="avatar' + (big ? ' big' : '') + '" aria-hidden="true">' + (u.photo ? '<img src="' + esc(u.photo) + '" alt="" referrerpolicy="no-referrer">' : esc(initials(u.name))) + '</span>';
  }
  function paintAcct() {
    var b = $('#acct-btn');
    if (!b) return;
    b.hidden = !acctEnabled();
    if (acct.user) { b.className = 'acct-btn signed'; b.innerHTML = avatarHtml(acct.user) + '<span class="nm">' + esc(acct.user.name) + '</span>'; b.setAttribute('aria-label', 'Your account (' + acct.user.name + ')'); }
    else { b.className = 'acct-btn'; b.textContent = 'Sign in'; b.removeAttribute('aria-label'); }
  }
  // Firestore REST: values are typed ({integerValue}, {mapValue}, …).
  function fsEnc(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Math.floor(v) === v && Math.abs(v) < 9e15 ? { integerValue: String(v) } : { doubleValue: v };
    if (typeof v === 'string') return { stringValue: v };
    var f = {};
    Object.keys(v).forEach(function (k) { f[k] = fsEnc(v[k]); });
    return { mapValue: { fields: f } };
  }
  function fsDec(x) {
    if (!x || typeof x !== 'object') return null;
    if ('integerValue' in x) return +x.integerValue;
    if ('doubleValue' in x) return +x.doubleValue;
    if ('stringValue' in x) return x.stringValue;
    if ('booleanValue' in x) return !!x.booleanValue;
    if ('mapValue' in x) { var o = {}, f = x.mapValue.fields || {}; Object.keys(f).forEach(function (k) { o[k] = fsDec(f[k]); }); return o; }
    return null;
  }
  function fsCall(method, body) {
    var u = window.firebase && window.firebase.auth().currentUser;
    if (!u) return Promise.reject(new Error('signed out'));
    var url = 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(FIREBASE.projectId) + '/databases/(default)/documents/users/' + encodeURIComponent(u.uid);
    return u.getIdToken().then(function (tok) {
      return fetch(url, { method: method, headers: { 'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', referrerPolicy: 'no-referrer' });
    }).then(function (r) {
      if (r.status === 404 && method !== 'PATCH') return null;
      if (!r.ok) throw new Error(r.status === 403 ? 'permission denied' : 'the server answered ' + r.status);
      return method === 'DELETE' ? null : r.json();
    });
  }
  // Read the account's progress, merge it with this browser's, write the result to both. One sync at a time.
  function acctSync() {
    if (!acct.user) return Promise.resolve();
    if (acct.syncing) { acct.again = true; return Promise.resolve(); }
    acct.syncing = true; acct.again = false; paintSync();
    var who = acct.user;
    return fsCall('GET').then(function (doc) {
      var remote = doc && doc.fields ? fsDec({ mapValue: { fields: doc.fields } }) : null;
      // Only fold this browser's local progress into the account if it belongs to this account.
      // Local progress is tagged with the uid it was last synced to (progOwner). On a shared
      // computer a different person signing in starts from their own account data instead of
      // inheriting the previous person's local copy. No tag = genuine signed-out practice, so merge.
      var owner = store.get('progOwner', null);
      var local = (owner == null || owner === who.uid) ? progGet() : null;
      var merged = progMerge(local, remote);
      progSave(merged);
      store.set('progOwner', who.uid);
      var out = { v: 1, name: who.name, photo: who.photo, created: remote && isFinite(remote.created) ? remote.created : Date.now(), updated: Date.now(), best: merged.best, days: merged.days };
      if (merged.cx) out.cx = merged.cx;
      return fsCall('PATCH', { fields: fsEnc(out).mapValue.fields });
    }).then(function () { acct.syncedAt = Date.now(); acct.error = ''; }, function (err) { acct.error = err.message; }).then(function () {
      acct.syncing = false;
      progressChanged();
      if (acct.again) acctPush();
    });
  }
  function acctPush() { if (!acct.user) return; clearTimeout(acct.timer); acct.timer = setTimeout(acctSync, 2000); }
  function syncText() {
    if (!acct.user) return '';
    if (acct.syncing) return 'Syncing your progress…';
    if (acct.error) return 'Could not sync just now (' + acct.error + '). Your progress is safe in this browser and syncs next time.';
    return acct.syncedAt ? 'Progress synced ' + fmtDate(acct.syncedAt) + '.' : 'Signed in.';
  }
  function paintSync() { var s = $('#acct-sync'); if (s) s.textContent = syncText(); }
  // Something changed what progress shows: repaint the parts of the current page that show it.
  function progressChanged() {
    paintSync();
    if ($('#today')) paintToday();
    var h = (location.hash || '').replace(/^#/, '');
    if ((h === 'progress' || h === 'history') && !$('#acct-ov')) viewProgress(true);
  }
  function authMsg(e) {
    var c = (e && e.code) || '';
    var M = {
      'auth/operation-not-allowed': 'This way of signing in is not switched on yet. Try another one.',
      'auth/configuration-not-found': 'Sign-in is not set up yet. Try again later.',
      'auth/unauthorized-domain': 'Sign-in is not set up for this address yet.',
      'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.',
      'auth/popup-closed-by-user': 'The sign-in window was closed before you finished.',
      'auth/cancelled-popup-request': 'The sign-in window was closed before you finished.',
      'auth/account-exists-with-different-credential': 'There is already an account with this email through another way of signing in. Use that one.',
      'auth/invalid-email': 'That email address does not look right.',
      'auth/missing-email': 'Enter your email address.',
      'auth/missing-password': 'Enter your password.',
      'auth/weak-password': 'Use a password of at least ' + MIN_NEW_PASSWORD + ' characters.',
      'auth/email-already-in-use': 'There is already an account with this email. Sign in instead.',
      'auth/invalid-credential': 'The email or the password is wrong.',
      'auth/invalid-login-credentials': 'The email or the password is wrong.',
      'auth/wrong-password': 'The email or the password is wrong.',
      'auth/user-not-found': 'The email or the password is wrong.',
      'auth/user-disabled': 'This account has been turned off.',
      'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
      'auth/network-request-failed': 'No connection. Check your internet and try again.',
      'auth/requires-recent-login': 'For your safety, sign out, sign in again, and then delete your account.'
    };
    return M[c] || 'Something went wrong (' + esc(c || (e && e.message) || 'unknown') + '). Try again.';
  }
  var G_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.7-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>';
  var GH_ICON = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  // Settings: appearance + fonts, saved in this browser (mirrors the ClassMate / ClassNotes settings).
  function openSettings() {
    if ($('#set-ov')) return;
    var prev = document.activeElement;
    var ov = el('<div class="overlay" id="set-ov"><div class="dialog set-dialog" role="dialog" aria-modal="true" aria-labelledby="set-h"></div></div>');
    var box = $('.dialog', ov);
    document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });

    var themeVal = prefs.theme || 'system';
    var fontVal = UI_FONTS[prefs.font] != null ? prefs.font : 'plex';
    var codeVal = CODE_FONTS[prefs.codeFont] != null ? prefs.codeFont : 'plex';

    function seg(name, attr, cur, opts) {
      return '<div class="seg" role="group" aria-label="' + name + '">' + opts.map(function (o) {
        var sty = o.font != null ? ' style="font-family:' + (o.font || 'var(--f-body)') + '"' : (o.mono != null ? ' style="font-family:' + (o.mono || 'var(--f-mono)') + '"' : '');
        return '<button type="button" class="seg-b' + (o.v === cur ? ' on' : '') + '" data-' + attr + '="' + o.v + '" aria-pressed="' + (o.v === cur) + '"' + sty + '>' + o.label + '</button>';
      }).join('') + '</div>';
    }
    // The theme collection as a grid of swatches (like the ClassNotes theme picker).
    function themeGrid(cur) {
      return '<div class="theme-grid" role="group" aria-label="Theme">' + THEME_PRESETS.map(function (p) {
        var sw = p.id === 'system'
          ? '<span class="theme-sw-chip theme-sw-sys"></span>'
          : '<span class="theme-sw-chip" style="background:' + p.bg + '"><span class="theme-sw-dot" style="background:' + p.accent + '"></span></span>';
        return '<button type="button" class="theme-sw' + (p.id === cur ? ' on' : '') + '" data-theme="' + p.id + '" aria-pressed="' + (p.id === cur) + '" title="' + p.name + '">' +
          sw + '<span class="theme-sw-name">' + p.name + '</span></button>';
      }).join('') + '</div>';
    }
    box.innerHTML = '<button class="icon-btn set-x" type="button" aria-label="Close">✕</button>' +
      '<h2 id="set-h">Settings</h2>' +
      '<div class="set-row"><label class="set-lab">Theme</label>' + themeGrid(themeVal) + '</div>' +
      '<div class="set-row"><label class="set-lab">Font</label>' +
        seg('Font', 'font', fontVal, [
          { v: 'plex', label: 'aloo', font: '' }, { v: 'system', label: 'System', font: UI_FONTS.system },
          { v: 'rounded', label: 'Rounded', font: UI_FONTS.rounded }, { v: 'newyork', label: 'New York', font: UI_FONTS.newyork },
          { v: 'georgia', label: 'Georgia', font: UI_FONTS.georgia }]) + '</div>' +
      '<div class="set-row"><label class="set-lab">Code font</label>' +
        seg('Code font', 'code', codeVal, [
          { v: 'plex', label: 'aloo Mono', mono: '' }, { v: 'system', label: 'System', mono: CODE_FONTS.system }]) +
        '<pre class="set-codedemo mono">for (int i = 0; i &lt; n; i++)</pre></div>' +
      '<p class="muted set-fine">Saved in this browser. Nothing to download — these themes and fonts are already on your device.</p>';

    function mark(group, attr, v) { $$('[data-' + attr + ']', box).forEach(function (b) { var on = b.getAttribute('data-' + attr) === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
    $$('[data-theme]', box).forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.theme; prefs.theme = v === 'system' ? undefined : v; savePrefs(); applyTheme(); mark('theme', 'theme', v); }); });
    $$('[data-font]', box).forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.font; prefs.font = v === 'plex' ? undefined : v; savePrefs(); applyFonts(); mark('font', 'font', v); }); });
    $$('[data-code]', box).forEach(function (b) { b.addEventListener('click', function () { var v = b.dataset.code; prefs.codeFont = v === 'plex' ? undefined : v; savePrefs(); applyFonts(); mark('code', 'code', v); }); });
    $('.set-x', box).addEventListener('click', close);
    var first = $('.theme-sw.on', box) || $('.seg-b.on', box); if (first) first.focus();
  }

  function openAccount(mode) {
    if (!acctEnabled() || $('#acct-ov')) return;
    var prev = document.activeElement, st = { mode: mode || 'signin', busy: false, msg: '', bad: false };
    var ov = el('<div class="overlay" id="acct-ov"><div class="dialog acct-dialog" role="dialog" aria-modal="true" aria-labelledby="acct-h"></div></div>');
    var box = $('.dialog', ov);
    document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    function say(msg, bad) { st.msg = msg; st.bad = !!bad; var m = $('#acct-msg', box); if (m) { m.innerHTML = msg; m.classList.toggle('bad', !!bad); } }
    function busy(on) { st.busy = on; $$('button, input', box).forEach(function (x) { if (!x.classList.contains('acct-x')) x.disabled = on; }); }
    function done(u) { close(); toast('Signed in as ' + (u.displayName || u.email || 'you') + '. Your progress now syncs.'); }
    function paint() {
      var u = acct.user, head = '<button class="icon-btn acct-x" type="button" aria-label="Close">✕</button>';
      if (u) {
        box.innerHTML = head + '<h2 id="acct-h">Your account</h2>' +
          '<div class="acct-me">' + avatarHtml(u, true) + '<div><b>' + esc(u.name) + '</b><span class="muted">' + esc(u.email ? u.email + ' · ' : '') + 'signed in with ' + esc(u.via) + '</span></div></div>' +
          '<p class="muted" id="acct-sync" role="status">' + esc(syncText()) + '</p>' +
          '<div class="row"><a class="btn" href="#progress" id="acct-prog">Open my progress</a><button class="btn primary" type="button" id="acct-out">Sign out</button></div>' +
          '<details class="acct-danger"><summary>Delete my account</summary><p class="muted">This deletes your aloo account and the progress saved in it. The progress in this browser stays until you clear it on the <a href="#cookies">storage page</a>.</p><button class="btn danger sm" type="button" id="acct-del">Delete my account</button></details>' +
          '<p class="acct-msg" id="acct-msg" role="status"></p>';
        $('#acct-prog', box).addEventListener('click', close);
        $('#acct-out', box).addEventListener('click', function () {
          busy(true);
          window.firebase.auth().signOut().then(function () { close(); toast('Signed out. Your progress stays in this browser.'); }, function (e) { busy(false); say(authMsg(e), true); });
        });
        $('#acct-del', box).addEventListener('click', function () {
          busy(true); say('Deleting…');
          fsCall('DELETE').then(function () { return window.firebase.auth().currentUser.delete(); }).then(function () { close(); toast('Your aloo account is deleted.'); }, function (e) { busy(false); say(authMsg(e), true); });
        });
      } else {
        var up = st.mode === 'signup', reset = st.mode === 'reset';
        box.innerHTML = head + '<h2 id="acct-h">' + (up ? 'Create your aloo account' : reset ? 'Reset your password' : 'Sign in to aloo') + '</h2>' +
          '<p class="muted acct-lede">' + (reset ? 'Enter the email you signed up with and we will send you a link to choose a new password.' : 'Keep your progress, streak and solved problems on every device. Your code stays in your browser either way.') + '</p>' +
          (reset ? '' : '<div class="oauth"><button class="btn oauth-btn" type="button" data-p="google">' + G_ICON + 'Continue with Google</button><button class="btn oauth-btn" type="button" data-p="github">' + GH_ICON + 'Continue with GitHub</button></div><div class="or"><span>or with email</span></div>') +
          '<form class="acct-form" id="acct-form" novalidate>' +
          (up ? '<div class="field"><label for="acct-name">Name</label><input class="input" id="acct-name" autocomplete="name" maxlength="60" placeholder="What should we call you?"></div>' : '') +
          '<div class="field"><label for="acct-email">Email</label><input class="input" id="acct-email" type="email" autocomplete="email" required placeholder="you@example.com"></div>' +
          (reset ? '' : '<div class="field"><label for="acct-pass">Password</label><input class="input" id="acct-pass" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" ' + (up ? 'minlength="' + MIN_NEW_PASSWORD + '" ' : '') + 'required' + (up ? ' placeholder="At least ' + MIN_NEW_PASSWORD + ' characters"' : '') + '></div>') +
          '<button class="btn primary lg" type="submit">' + (up ? 'Create account' : reset ? 'Send the reset link' : 'Sign in') + '</button></form>' +
          '<p class="acct-msg" id="acct-msg" role="status"></p>' +
          '<p class="acct-alt">' + (up ? 'Already have an account? <button class="link" type="button" data-m="signin">Sign in</button>' :
            reset ? '<button class="link" type="button" data-m="signin">Back to sign in</button>' :
            'New to aloo? <button class="link" type="button" data-m="signup">Create an account</button> · <button class="link" type="button" data-m="reset">Forgot your password?</button>') + '</p>' +
          '<p class="acct-fine">By continuing you agree to the <a href="#terms">Terms</a> and the <a href="#privacy">Privacy Policy</a>.</p>';
        $$('[data-m]', box).forEach(function (b) { b.addEventListener('click', function () { st.mode = b.dataset.m; st.msg = ''; paint(); var f = $('input', box); if (f) f.focus(); }); });
        $$('.acct-fine a', box).forEach(function (a) { a.addEventListener('click', close); });
        $$('.oauth-btn', box).forEach(function (b) {
          b.addEventListener('click', function () {
            // The SDK is loaded when the dialog opens: the window has to open straight from the click, or browsers block it.
            if (!window.firebase || !window.firebase.auth) { say('Still loading sign-in… try again in a second.'); return; }
            var F = window.firebase.auth, prov = b.dataset.p === 'google' ? new F.GoogleAuthProvider() : new F.GithubAuthProvider();
            if (b.dataset.p === 'google') prov.setCustomParameters({ prompt: 'select_account' });
            busy(true); say('');
            if (inAppWrapper()) {
              // Native wrapper: full-page redirect (the popup flow can't complete in a WKWebView).
              // The page navigates away; getRedirectResult() finishes it when the app comes back.
              say('Opening sign-in…');
              window.firebase.auth().signInWithRedirect(prov).then(null, function (e) { busy(false); say(authMsg(e), true); });
              return;
            }
            window.firebase.auth().signInWithPopup(prov).then(function (r) { done(r.user); }, function (e) { busy(false); if (e && e.code === 'auth/popup-closed-by-user') say(''); else say(authMsg(e), true); });
          });
        });
        $('#acct-form', box).addEventListener('submit', function (e) {
          e.preventDefault();
          if (st.busy) return;
          var email = $('#acct-email', box).value.trim(), pass = $('#acct-pass', box) ? $('#acct-pass', box).value : '', name = $('#acct-name', box) ? $('#acct-name', box).value.trim() : '';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Enter a valid email address.', true); $('#acct-email', box).focus(); return; }
          if (!reset && (up ? pass.length < MIN_NEW_PASSWORD : !pass)) { say(up ? 'Use a password of at least ' + MIN_NEW_PASSWORD + ' characters.' : 'Enter your password.', true); $('#acct-pass', box).focus(); return; }
          busy(true); say(reset ? 'Sending…' : up ? 'Creating your account…' : 'Signing in…');
          loadFirebase().then(function () {
            var A = window.firebase.auth();
            if (reset) return A.sendPasswordResetEmail(email).then(null, function (err) { if (err && err.code === 'auth/user-not-found') return; throw err; }).then(function () { busy(false); say('If there is an account for ' + esc(email) + ', a reset link is on its way. Check your inbox.'); });
            if (up) return A.createUserWithEmailAndPassword(email, pass).then(function (r) {
              return (name ? r.user.updateProfile({ displayName: name.slice(0, 60) }) : Promise.resolve()).then(function () { setUser(A.currentUser); done(A.currentUser); });
            });
            return A.signInWithEmailAndPassword(email, pass).then(function (r) { done(r.user); });
          }).catch(function (err) { busy(false); say(authMsg(err), true); });
        });
      }
      $('.acct-x', box).addEventListener('click', close);
      if (st.msg) say(st.msg, st.bad);
    }
    paint();
    var first = $('.oauth-btn, input, #acct-out', box);
    if (first) first.focus();
    if (!acct.user) loadFirebase().catch(function (e) { say('Sign-in did not load (' + esc(e.message) + '). Check your connection and try again.', true); });
  }

  // ---------------------------------------------------------------- router
  var BASE_TITLE = document.title;
  var PAGE_TITLES = { exams: 'Midterms', finals: 'Finals', interviews: 'Interviews', code: 'alooCode', quizzes: 'Course quizzes', homework: 'Homework', bagrut: 'Bagrut CS (C#) practice', 'bagrut-papers': 'Bagrut CS (C#) papers', physics: 'Physics 1M finals', 'physics-midterms': 'Physics 1M midterms', playground: 'C compiler', complexity: 'Complexity drill', progress: 'Your progress', history: 'Your progress', how: 'How grading works', privacy: 'Privacy Policy', terms: 'Terms of Use', cookies: 'Cookies & storage' };
  function route() {
    var h = (location.hash || '').replace(/^#/, '') || 'home', m;
    var em = h.match(new RegExp('^(' + EXAM_RE + ')(-live|-r\\d+)?$'));
    document.title = em ? examLabel(em[1]) + (em[2] === '-live' ? ' (in progress)' : em[2] ? ' results' : '') + ' · aloo' : PAGE_TITLES[h] ? PAGE_TITLES[h] + ' · aloo' : BASE_TITLE;
    if (h === 'home') return viewHome(false);
    if (h === 'exams') return viewHome(true, 'midterm');
    if (h === 'finals') return viewHome(true, 'final');
    if (h === 'interviews') return viewHome(true, 'interview');
    if (h === 'code') return viewHome(true, 'code');
    if (h === 'quizzes') return viewHome(true, 'quiz');
    if (h === 'homework') return viewHome(true, 'hw');
    if (h === 'bagrut') return viewHome(true, 'bagrut');
    if (h === 'bagrut-papers') return viewHome(true, 'bagrut-papers');
    if (h === 'physics') return viewHome(true, 'physics-final');
    if (h === 'physics-midterms') return viewHome(true, 'physics-midterm');
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')$')))) return viewLobby(m[1]);
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')-live$')))) return viewWorkspace(m[1]);
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')-r(\\d+)$')))) return viewResult(m[1], m[2]);
    if ((m = h.match(new RegExp('^print-(' + EXAM_RE + ')-(he|en)(?:-(\\d+))?$')))) return viewPrint(m[1], m[2], +m[3] || 0);
    if (h === 'playground') return viewPlayground();
    if (h === 'complexity') return viewComplexity();
    if (h === 'progress' || h === 'history') return viewProgress();
    if (h === 'how') return viewHow();
    if (h === 'privacy') return viewPrivacy();
    if (h === 'terms') return viewTerms();
    if (h === 'cookies') return viewCookies();
    return viewHome(false);
  }

  // ---------------------------------------------------------------- chrome: theme, fonts, footer
  // Font choices (like the ClassMate / ClassNotes settings). All stacks resolve to fonts already on the
  // device or already loaded, so changing them costs no extra download and works offline.
  var UI_FONTS = {
    plex: '',   // '' = the site default (IBM Plex), set in :root
    system: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, "IBM Plex Sans Hebrew", sans-serif',
    rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", system-ui, -apple-system, "Segoe UI", sans-serif',
    newyork: 'ui-serif, "New York", Charter, Georgia, "Times New Roman", "IBM Plex Sans Hebrew", serif',
    georgia: 'Georgia, "Iowan Old Style", "Times New Roman", "IBM Plex Sans Hebrew", serif'
  };
  var CODE_FONTS = {
    plex: '',   // '' = the site default (IBM Plex Mono)
    system: 'ui-monospace, "SF Mono", "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace'
  };
  // The theme collection (ported from the ClassNotes / ClassMate palette). 'system' follows the OS;
  // 'light'/'dark' are aloo's own; the rest have a :root[data-theme="…"] block in the stylesheet.
  var THEME_PRESETS = [
    { id: 'system', name: 'System', dark: null },
    { id: 'light',  name: 'Light',  dark: false, bg: '#ffffff', accent: '#2f49d8' },
    { id: 'dark',   name: 'Dark',   dark: true,  bg: '#141820', accent: '#9bb6ff' },
    { id: 'coffee', name: 'Coffee', dark: false, bg: '#FBF4E7', accent: '#88511E' },
    { id: 'matcha', name: 'Matcha', dark: false, bg: '#F8FAEF', accent: '#416835' },
    { id: 'rose',   name: 'Rosé',   dark: false, bg: '#FFFAF3', accent: '#8D4A5D' },
    { id: 'sand',   name: 'Sand',   dark: false, bg: '#FCF6EC', accent: '#8C4F26' },
    { id: 'sky',    name: 'Sky',    dark: false, bg: '#F6FAFD', accent: '#38608F' },
    { id: 'lavender', name: 'Lavender', dark: false, bg: '#FAF7FE', accent: '#66558E' },
    { id: 'peach',  name: 'Peach',  dark: false, bg: '#FFF7F2', accent: '#904B3F' },
    { id: 'mint',   name: 'Mint',   dark: false, bg: '#F4FAF7', accent: '#096B5A' },
    { id: 'midnight', name: 'Midnight', dark: true, bg: '#0A0F20', accent: '#8FA6FF' },
    { id: 'nord',   name: 'Nord',   dark: true,  bg: '#272C36', accent: '#88C0D0' },
    { id: 'forest', name: 'Forest', dark: true,  bg: '#272E33', accent: '#A7C080' },
    { id: 'dracula', name: 'Dracula', dark: true, bg: '#21222C', accent: '#BD93F9' },
    { id: 'obsidian', name: 'Obsidian', dark: true, bg: '#0B0C0E', accent: '#57D6E0' },
    { id: 'wine',   name: 'Wine',   dark: true,  bg: '#1C0B10', accent: '#EC9AAE' },
    { id: 'solarized', name: 'Solarized', dark: true, bg: '#00232C', accent: '#C99A2E' },
    { id: 'plum',   name: 'Plum',   dark: true,  bg: '#17101E', accent: '#C9A2ED' },
    { id: 'ocean',  name: 'Ocean',  dark: true,  bg: '#07171C', accent: '#56C7D4' }
  ];
  var DARK_THEMES = {}; THEME_PRESETS.forEach(function (p) { if (p.dark) DARK_THEMES[p.id] = 1; });
  function applyTheme() {
    var t = prefs.theme;
    if (t && t !== 'system') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');   // 'system' / unset: follow the OS
  }
  function applyFonts() {
    var de = document.documentElement.style;
    var ui = UI_FONTS[prefs.font] || '', mono = CODE_FONTS[prefs.codeFont] || '';
    if (ui) { de.setProperty('--f-body', ui); de.setProperty('--f-display', ui); }
    else { de.removeProperty('--f-body'); de.removeProperty('--f-display'); }
    if (mono) de.setProperty('--f-mono', mono); else de.removeProperty('--f-mono');
  }
  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return !!DARK_THEMES[t];   // 'dark' + the dark collection themes; light ones -> false
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function boot() {
    $('#brand-logo').innerHTML = LOGO;
    $('#dev-link').href = DEV.github; $('#dev-name').textContent = DEV.name;
    $('#year').textContent = '2026';
    applyTheme();
    applyFonts();
    $('#theme-btn').addEventListener('click', function () {
      prefs.theme = isDark() ? 'light' : 'dark'; savePrefs(); applyTheme();
    });
    var setBtn = $('#settings-btn'); if (setBtn) setBtn.addEventListener('click', function () { openSettings(); });
    progMigrate();
    paintAcct();
    $('#acct-btn').addEventListener('click', function () { openAccount(); });
    // Ask the browser to keep our storage (the sign-in session lives in it). Granted silently on
    // installed/engaged sites; on iOS Safari a session only truly survives when aloo is added to the
    // Home Screen (its own storage container is exempt from the 7-day tracking-prevention wipe).
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) { /* unsupported */ }
    // Signed in before: restore the session (the SDK keeps it in IndexedDB) and sync.
    if (acctEnabled() && prefs.acct) loadFirebase().catch(function () { /* offline: progress stays local */ });
    initDownloads();
    window.addEventListener('hashchange', route);
    route();
    dismissSplash();
    // Warm the C compiler during idle time, not during first paint: it fetches the toolchain (~275 KB)
    // and compiles, which shouldn't compete with loading the page (and may never be needed on, say, the
    // home or physics pages). requestIdleCallback where available, else a short timeout.
    var warm = function () { try { warmCompiler(); } catch (e) { setCC('error', 'Compiler unavailable'); } };
    if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
