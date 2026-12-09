/* aloo · الوو — midterm, final and interview practice for 234114/234117. Everything runs in the browser. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- config
  var DEV = { name: 'Tony', github: 'https://github.com/Tony11-dot' };
  var TOOLCHAIN_URL = new URL('toolchain.json', location.href).href;
  var CC_URL = new URL('cc.wasm', location.href).href;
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
    cs: { key: 'cs', name: 'Intro to CS (C)', tracks: ['midterm', 'final', 'interview', 'code'] },
    bagrut: { key: 'bagrut', name: 'Bagrut CS (C#)', tracks: ['bagrut', 'bagrut-papers'] },
    physics: { key: 'physics', name: 'Physics 1M', tracks: ['physics-midterm', 'physics-final'] }
  };
  function isBagrut(trackKey) { return trackKey === 'bagrut' || trackKey === 'bagrut-papers'; }
  function subjectOf(trackKey) { return /^physics/.test(trackKey) ? SUBJECTS.physics : isBagrut(trackKey) ? SUBJECTS.bagrut : SUBJECTS.cs; }
  var TRACK_KEYS = ['midterm', 'final', 'interview', 'code', 'bagrut', 'bagrut-papers', 'physics-midterm', 'physics-final'];
  var EXAM_RE = '(?:[efiyz]\\d\\d|[pbr]\\d{3})';
  function trackOf(id) {
    var c = id && id[0];
    return c === 'f' ? TRACKS.final : c === 'i' ? TRACKS.interview : c === 'p' ? TRACKS.code : c === 'b' ? TRACKS.bagrut : c === 'r' ? TRACKS['bagrut-papers'] : c === 'y' ? TRACKS['physics-final'] : c === 'z' ? TRACKS['physics-midterm'] : TRACKS.midterm;
  }
  function levelName(id, d) { return trackOf(id).levels[d] || ''; }
  function levelCount(id) { return Object.keys(trackOf(id).levels).length; }
  function srcName(id, n) { var t = trackOf(id); return t.key === 'code' ? 'solution.c' : isBagrut(t.key) ? 'Program.cs' : t.file + n + '.c'; }
  // alooCode and Bagrut questions are solved in the page: the editor has a Submit button (exams take an uploaded file).
  function editorTrack(id) { var k = trackOf(id).key; return k === 'code' || isBagrut(k); }
  function isCs(q) { return !!q && q.lang === 'cs'; }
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
    'midterm-winter-2026': { name: 'Midterm Winter 2026', note: '<b>The real midterm, winter 2026/27.</b> The three questions of the Technion midterm, with their examples and skeletons, retold in aloo’s words and graded on hidden tests written for aloo.' }
  };
  // Where a question comes from: a plain name ("Technion", "Claude", "LeetCode") and an optional reference.
  function sourceText(q) { return q.source ? q.source + (q.source_ref ? ' · ' + q.source_ref : '') : ''; }
  // The answer table of the finals' complexity question, as printed on the real papers (letters a-z).
  var BIG_O = ['1', 'log log n', 'log n', 'log<sup>2</sup> n', '√n', '√n · log n', 'n', 'n log n', 'n log<sup>2</sup> n', 'n<sup>3/2</sup>', 'n<sup>2</sup>',
    'n<sup>2</sup> log log n', 'n<sup>2</sup> log n', 'n<sup>3</sup> log n', 'n<sup>3</sup>', 'n<sup>4</sup>', '2<sup>√n</sup>', '2<sup>n/3</sup>', '2<sup>n/2</sup>',
    '3<sup>n/3</sup>', '3<sup>n/2</sup>', '2<sup>n</sup>', 'n · 2<sup>n</sup>', '3<sup>n</sup>', 'n<sup>2</sup> · 3<sup>n</sup>', 'n<sup>3</sup> · 3<sup>n</sup>'];
  var MOTTOS = [
    ['en', 'Read the question twice. Write the code once.'],
    ['he', 'אין דבר העומד בפני הרצון.'],
    ['ar', 'من جدّ وجد، ومن زرع حصد.'],
    ['en', 'Edge cases are where the points hide. Go find them.'],
    ['en', 'Off-by-one is the oldest bug in the book. Check every < and <=.'],
    ['ar', 'رحلة الألف ميل تبدأ بخطوة.'],
    ['he', 'מי שמתאמן היום, רגוע מחר.'],
    ['en', 'Tomorrow is just today’s practice with a clock on the wall.'],
    ['en', 'Stuck for ten minutes? Move on. Come back with fresh eyes.'],
    ['ar', 'الصبر مفتاح الفرج.'],
    ['en', 'Calm hands, clean loops, correct output.'],
    ['he', 'לאט ובטוח. כל טסט שעובר הוא נקודה בכיס.'],
    ['en', 'printf("you got this");'],
    ['en', 'A blank answer is 0. printIDontKnow() is 20%. Know the difference.'],
    ['ar', 'العلم نور.'],
    ['en', 'Overflow lives in int. Sleep in long long.'],
    ['he', 'תאמין בעצמך. הקומפיילר כבר מאמין בך.'],
    ['en', 'Trace one example by hand before you trust your loop.']
  ];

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
    '<g class="handset"><path d="M40 14 C24 14 15 22 15 32 C15 42 24 50 40 50" fill="none" stroke-width="7.5" stroke-linecap="round" style="stroke:var(--ink)"/>' +
    '<path class="hs" d="M33 7.5 h9.5 a4.5 4.5 0 0 1 4.5 4.5 v4 a4.5 4.5 0 0 1 -4.5 4.5 h-9.5 a3 3 0 0 1 -3 -3 v-7 a3 3 0 0 1 3 -3z"/>' +
    '<path class="hs" d="M33 43.5 h9.5 a4.5 4.5 0 0 1 4.5 4.5 v4 a4.5 4.5 0 0 1 -4.5 4.5 h-9.5 a3 3 0 0 1 -3 -3 v-7 a3 3 0 0 1 3 -3z"/></g>' +
    '<path class="ring r1" d="M55 26.5 A8 8 0 0 1 55 37.5"/>' +
    '<path class="ring r2" d="M61 21.5 A15 15 0 0 1 61 42.5"/>' +
    '<path class="ring r3" d="M67 16.5 A22 22 0 0 1 67 47.5"/></svg>';
  function ringLogo() {
    var l = $('.site-head .logo');
    if (!l) return;
    l.classList.remove('ringing'); void l.getBoundingClientRect(); l.classList.add('ringing');
  }

  // ---------------------------------------------------------------- grader (web worker)
  var WORKER_URL = null;
  function workerUrl() {
    if (!WORKER_URL) {
      var src = $('#wasi-src').textContent + '\n' + $('#worker-src').textContent;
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
  var grader = new Grader();
  var csGrader = new Grader({ module: true, url: CS_WORKER_URL, compileMs: 120000 });
  function graderFor(q) { return isCs(q) ? csGrader : grader; }
  // The C# compiler is about 7 MB: it starts loading when a Bagrut question opens, so the first Submit is quick.
  function warmCs() { if (!csGrader.warm && !csGrader.worker) csGrader.compile('public class Program { public static void Main() { } }', 'Program.cs').catch(function () {}); }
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
    var t = trackOf(id), want = /^physics/.test(t.key) || isBagrut(t.key) ? null : t.questions, most = isBagrut(t.key) ? t.questions : 20;
    var ok = ex && ex.id === id && Array.isArray(ex.questions) && (want ? ex.questions.length === want : ex.questions.length >= 1 && ex.questions.length <= most) && ex.questions.every(function (q) {
      if (isChoice(q)) return q.statement_en && q.statement_he && Array.isArray(q.parts) && q.parts.length;
      return q && q.skeleton && q.solution && q.statement_en && q.statement_he && Array.isArray(q.examples) && q.examples.length && Array.isArray(q.tests) && q.tests.length;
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
  function examNum(id) { return id.replace(/^[efiypzb]/, ''); }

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
  var CM_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
  var CM_CORE = ['codemirror.min.js', 'sha384-ZYmwuq4n2gOcNxMSiJ6jyTj+BbIrilr7p6dlq6q5nmSWKmsH9UU4K1qqjycMkfmR'];
  var CM_PARTS = [
    ['mode/clike/clike.min.js', 'sha384-o9m634t2Hy35pPNKd9Xe16ntbSw11jCOuKPDrzQGXI8k87L2JZthaA3rwmJjnF7Z'],
    ['addon/edit/matchbrackets.min.js', 'sha384-LjCI3E8qhhxXZvu7+FCvqx9eZYSowFvuJ7z54KsgI/BDPGKEuysqCg/vYiKHvC4Y'],
    ['addon/edit/closebrackets.min.js', 'sha384-69mJoUoPPF/C7qPs6lLjvXvrt6w225+rmxWqGO3a1glVjITdnnwPQOtG9FRTd2Ni'],
    ['addon/selection/active-line.min.js', 'sha384-hcxaXyAtJ30s2NeDu1OHWsQRiHiWuYLTbI596+YFb+f2pFhzO0mDuahZziRPPDxg'],
    ['addon/comment/comment.min.js', 'sha384-B6Af6BES5glvxvAPc9Vrl9t1lHx1k3iL8AcT1XmsmlEVZudSW8E+8CA1TxVbdQbj'],
    ['addon/runmode/runmode.min.js', 'sha384-/cmd3Km1T/tqET+aLxnD1Mm39cKeLo/PJND23EE1dPX1iF7ukaPcMvD0aX2gBS6d']
  ];
  var cmLoading = null;
  function loadScript(file) {
    return new Promise(function (resolve) {
      var tag = document.createElement('script');
      tag.src = CM_BASE + file[0]; tag.integrity = file[1]; tag.crossOrigin = 'anonymous';
      tag.onload = tag.onerror = function () { resolve(); };
      (document.head || document.body).appendChild(tag);
    });
  }
  function ensureCM() {
    if (!cmLoading) cmLoading = loadScript(CM_CORE).then(function () { return window.CodeMirror ? Promise.all(CM_PARTS.map(loadScript)) : null; });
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

  // ---------------------------------------------------------------- course rules check
  var C_KEYWORDS = { 'if': 1, 'for': 1, 'while': 1, 'switch': 1, 'return': 1, 'sizeof': 1, 'do': 1, 'else': 1, 'case': 1 };
  var C_TYPES = /^(int|char|bool|double|float|long|short|unsigned|signed|void)$/;
  var ALLOWED = { printf: 1, scanf: 1, malloc: 1, free: 1, exit: 1, printIDontKnow: 1, read_arr: 1 };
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
  function rulesCheck(src, skeleton, q) {
    q = q || {};
    var code = stripC(src), warn = [], allow = {};
    (q.allow || []).forEach(function (f) { allow[f] = 1; });
    var noPre = code.replace(/^\s*#.*$/gm, '');
    var defined = {}, m, re = /\b([A-Za-z_]\w*)\s*\([^;{}]*\)\s*\{/g;
    while ((m = re.exec(noPre))) defined[m[1]] = 1;
    var reMacro = /^\s*#\s*define\s+([A-Za-z_]\w*)\(/gm;
    while ((m = reMacro.exec(code))) defined[m[1]] = 1;
    var bad = {}, re2 = /\b([A-Za-z_]\w*)\s*\(/g;
    while ((m = re2.exec(noPre))) {
      var n = m[1];
      if (C_KEYWORDS[n] || defined[n] || ALLOWED[n] || allow[n] || C_TYPES.test(n)) continue;
      if (/^(midterm_quiz|mt|exam|interview)_q\d$/.test(n)) continue;
      bad[n] = 1;
    }
    var badList = Object.keys(bad);
    if (badList.length) warn.push('Calls library functions: ' + badList.map(function (x) { return x + '()'; }).join(', ') + '. Only printf/scanf are allowed unless the question says otherwise.');
    if (/\bstatic\b/.test(noPre)) warn.push('Uses static. Static variables are not allowed in this course.');
    var depth = 0, stmt = '', globals = [];
    for (var i = 0; i < noPre.length; i++) {
      var ch = noPre[i];
      if (ch === '{') { if (depth === 0 && /=\s*$/.test(stmt)) globals.push(stmt.trim()); depth++; stmt = ''; continue; }
      if (ch === '}') { depth--; stmt = ''; continue; }
      if (depth !== 0) continue;
      if (ch === ';') {
        var s = stmt.trim();
        if (s && s.replace(/\[[^\]]*\]/g, '').indexOf('(') < 0 && !/^typedef\b/.test(s) && !/^(struct|enum|union)\b[^=]*$/.test(s)) globals.push(s);
        stmt = '';
      } else stmt += ch;
    }
    if (globals.length) warn.push('Declares global variables (' + globals.slice(0, 3).map(function (g) { return g.replace(/\s+/g, ' ').slice(0, 40); }).join('; ') + '). Globals are not allowed.');
    var a = extractFn(stripC(src), 'main'), b = extractFn(stripC(skeleton), 'main');
    var norm = function (x) { return (x || '').replace(/printIDontKnow\s*\(\s*\)\s*;/g, '').replace(/\s+/g, ''); };
    if (a && b && norm(a) !== norm(b)) warn.push('main() was changed. The exam forbids changing main (except uncommenting printIDontKnow).');
    if (!a) warn.push('main() is missing.');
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
  function verdictOf(r, exp) {
    if (!r) return { ok: false, why: 'Not run' };
    if (r.kind === 'tle') return { ok: false, why: 'Time limit exceeded (' + (TEST_TL_MS / 1000) + ' s) — infinite loop?' };
    if (r.kind === 'ole') return { ok: false, why: 'Output limit exceeded (64 KB)' };
    if (r.kind === 'trap') return { ok: false, why: 'Runtime error: ' + runtimeMsg(r.trap) };
    var ok = normOut(r.out) === normOut(exp);
    return { ok: ok, why: ok ? '' : 'Wrong output' };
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
      var marks = [];
      return {
        cm: cm,
        get: function () { return cm.getValue(); },
        set: function (v) { cm.setValue(v); cm.clearHistory(); },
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
      cm: null, get: function () { return ta.value; }, set: function (v) { ta.value = v; }, onChange: function (fn) { ta.addEventListener('input', fn); },
      refresh: function () {}, focus: function () { ta.focus(); }, gotoLine: function () { ta.focus(); }, markErrors: function () {}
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

  // ---------------------------------------------------------------- layout shell
  var view = null, cleanup = [];
  function onCleanup(fn) { cleanup.push(fn); }
  function setView(html, navKey) {
    cleanup.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); cleanup = [];
    view = $('#view');
    view.innerHTML = html;
    $$('.nav a').forEach(function (a) { if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    highlightIn(view);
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
  function bestFor(id) { var b = null; attemptsFor(id).forEach(function (a) { if (b === null || a.total > b) b = a.total; }); return b; }

  // ---------------------------------------------------------------- views: home
  function viewHome(scrollToExams, trackKey) {
    var track = TRACKS[trackKey] || TRACKS.midterm;
    var sample = '' +
      '<div class="ag-card" aria-label="Example of autograder results">' +
      '<div class="ag-head"><h2>Autograder results <span class="muted">· Q2</span></h2><span class="ag-score">26.4 / 33.0</span></div>' +
      '<div class="test pass"><div class="t-row"><i class="bar"></i><span class="t-name">Test 01 · Compilation</span><span class="t-pts">passed</span></div></div>' +
      '<div class="test pass"><div class="t-row"><i class="bar"></i><span class="t-name">Test 02 · Example 1</span><span class="t-pts">passed</span></div></div>' +
      '<details class="test fail" open><summary><i class="bar"></i><span class="t-name">Test 03 · Example 2</span><span class="t-pts">failed</span></summary>' +
      '<div class="t-body"><div class="io-pair"><div class="io"><span class="io-lbl">Your output</span><pre>' + diffHtml('2', '3') + '</pre></div>' +
      '<div class="io"><span class="io-lbl">Expected output</span><pre>3</pre></div></div></div></details>' +
      '<div class="test warn"><div class="t-row"><i class="bar"></i><span class="t-name">Hidden tests</span><span class="t-pts">160 / 200</span></div></div>' +
      '<div class="ag-caption">What every submission returns. Hidden tests are revealed, with your output, when you finish the exam.</div></div>';
    setView(
      '<section class="hero"><div class="wrap grid">' +
      '<div><span class="eyebrow">Technion · 234114 / 234117 · Exam practice</span>' +
      '<h1>The midterm is calling. <span class="hl-sweep">Pick up.</span> <span class="ar" lang="ar">ألو؟</span></h1>' +
      '<p class="lede">Intro to CS in C: midterms and finals in the exact course format, coding-interview rounds and alooCode problems, compiled in your browser and graded on hundreds of hidden tests. Physics 1M: the real multiple-choice finals, with their drawings and answers.</p>' +
      '<div class="ctas"><a class="btn primary" href="#' + FIRST_EXAM + '">Start with a warm-up</a><a class="btn" href="#exams">Browse all exams</a><a class="btn ghost" href="#playground">Open the C compiler</a></div>' +
      '<div class="stats" id="stats"><div class="stat"><b>·</b><span>exams</span></div></div></div>' +
      '<div>' + sample + '</div></div></section>' +
      '<section class="wrap" id="exams-sec"><div class="sec-head"><div><span class="eyebrow">The exam shelf</span><h2>Choose an exam</h2></div>' +
      '<div class="filters"><div class="seg subj-seg" role="group" aria-label="Subject" id="subj-seg">' + Object.keys(SUBJECTS).map(function (k) {
        return '<button type="button" data-s="' + k + '" aria-pressed="' + (subjectOf(track.key).key === k) + '">' + SUBJECTS[k].name + '</button>';
      }).join('') + '</div><div class="seg track-seg" role="group" aria-label="Exam type" id="track-seg"></div><div class="seg" role="group" aria-label="Filter by level" id="diff-seg"></div></div></div>' +
      '<p class="muted shelf-note" id="shelf-note"></p>' +
      '<div class="exams" id="exam-grid">' + new Array(8).join('<div class="booklet skeleton" aria-hidden="true"></div>') + '</div></section>',
      'exams');
    loadIndex().then(function (idx) {
      var tests = 0, qs = 0;
      idx.exams.forEach(function (e) { e.questions.forEach(function (q) { tests += q.tests; qs++; }); });
      var done = idx.exams.filter(function (e) { return bestFor(e.id) !== null; }).length;
      var count = function (k) { return idx.exams.filter(function (e) { return trackOf(e.id).key === k; }).length; };
      $('#stats').innerHTML =
        '<div class="stat"><b class="tnum">' + count('midterm') + '</b><span>midterms</span></div>' +
        (count('final') ? '<div class="stat"><b class="tnum">' + count('final') + '</b><span>finals</span></div>' : '') +
        (count('interview') ? '<div class="stat"><b class="tnum">' + count('interview') + '</b><span>interview rounds</span></div>' : '') +
        (count('code') ? '<div class="stat"><b class="tnum">' + count('code') + '</b><span>alooCode problems</span></div>' : '') +
        (count('bagrut') + count('bagrut-papers') ? '<div class="stat"><b class="tnum">' + (count('bagrut') + count('bagrut-papers')) + '</b><span>Bagrut questions (C#)</span></div>' : '') +
        (count('physics-final') ? '<div class="stat"><b class="tnum">' + count('physics-final') + '</b><span>physics finals</span></div>' : '') +
        '<div class="stat"><b class="tnum">' + qs + '</b><span>questions</span></div>' +
        '<div class="stat"><b class="tnum">' + tests.toLocaleString('en-US') + '</b><span>hidden tests</span></div>' +
        '<div class="stat"><b class="tnum">0</b><span>bytes of code uploaded</span></div>' +
        (done ? '<div class="stat"><b class="tnum">' + done + '/' + idx.exams.length + '</b><span>attempted by you</span></div>' : '');
      var grid = $('#exam-grid');
      var NOTES = {
        midterm: 'Three questions, 75 minutes, like the 234114/7 midterm. Level 3 is calibrated on the real papers.',
        final: 'Four questions, three hours, like the 234114/7 final: complexity, two algorithms with complexity requirements, recursion. Questions marked Technion retell real past finals.',
        interview: 'Two problems, 45 minutes, in C. Levels and the companies candidates report them at, as on LeetCode.',
        code: 'alooCode: single problems by level and topic, like LeetCode. Write in the editor, submit as often as you like, and collect the green ticks.',
        bagrut: 'Computer Science Bagrut, 5 units (899381), in C#: chains of nodes and queues with the course\'s Unit4 classes. Practice questions written for aloo: write iterative methods, and trace recursive ones (what does the method return?). Level 3 is calibrated on the real papers (2016-2024), which have their own tab. Solve in the editor: a real C# compiler runs in your browser.',
        'bagrut-papers': 'Questions from real Bagrut papers (899381, 2016-2024), retold in aloo\'s words, each with its sitting and question number. The methods to write are graded on hidden tests written for aloo; the recursion questions are traced, as on the paper. The practice questions written for aloo are in the Practice tab.',
        'physics-final': 'Physics 1M (114071) finals, multiple choice, three hours, like the real papers: the questions, their drawings and the official answers.',
        'physics-midterm': 'Practice midterms on the first half of Physics 1M (vectors and kinematics, Newton\'s laws, reference frames, work and energy), in the finals\' multiple-choice style. The ones marked Technion are real past midterms with their official answers; the others are written for aloo.'
      };
      var topic = '', query = '';
      // alooCode is a problem list, not a shelf of booklets: status, number, title, level, topics; filters by topic and name.
      function topicsOf(e) { var t = []; e.questions.forEach(function (q) { (q.topics || []).forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); }); }); return t; }
      function renderCode(list) {
        var lvl = isBagrut(track.key) ? { 1: 'easy', 2: 'easy', 3: 'medium', 4: 'hard' } : { 1: 'easy', 2: 'medium', 3: 'hard' };
        var solved = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key && bestFor(e.id) === 100; }).length;
        var total = idx.exams.filter(function (e) { return trackOf(e.id).key === track.key; }).length;
        grid.className = 'code-wrap';
        grid.innerHTML = '<div class="code-bar"><input class="input" id="code-q" type="search" placeholder="Search problems" value="' + esc(query) + '" aria-label="Search problems">' +
          '<select class="input" id="code-topic" aria-label="Topic"><option value="">All topics</option>' + codeTopics().map(function (t) { return '<option' + (t === topic ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
          '<span class="muted code-count tnum">' + solved + ' / ' + total + ' solved</span></div>' +
          (list.length ? '<div class="table-scroll"><table class="code-table"><thead><tr><th class="st" aria-label="Status"></th><th>#</th><th>Title</th><th>Level</th><th>Topics</th></tr></thead><tbody>' + list.map(function (e) {
            var best = bestFor(e.id);
            return '<tr><td class="st">' + (best === 100 ? '<span class="tick" title="Solved">✓</span>' : best !== null ? '<span class="half" title="Attempted">◐</span>' : '') + '</td>' +
              '<td class="tnum muted">' + examNum(e.id) + '</td><td><a href="#' + e.id + '">' + esc(e.title_en) + '</a></td>' +
              '<td><span class="lvl ' + lvl[e.difficulty] + '">' + levelName(e.id, e.difficulty) + '</span></td>' +
              '<td class="tags">' + topicsOf(e).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted">No problems match.</p>');
        $('#code-q').addEventListener('input', function () { query = this.value; var pos = this.selectionStart; render(curD); var i = $('#code-q'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } });
        $('#code-topic').addEventListener('change', function () { topic = this.value; render(curD); });
      }
      function codeTopics() {
        var seen = {};
        idx.exams.forEach(function (e) { if (trackOf(e.id).key === track.key) topicsOf(e).forEach(function (t) { seen[t] = 1; }); });
        return Object.keys(seen).sort();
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
            '<div><span class="num">' + examNum(e.id) + '</span></div>' +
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
        '<div class="panel"><h2>Get the files</h2><p class="muted" style="font-size:14px;margin-bottom:12px">Like exam day: you receive the C skeleton files, the questions as a PDF and <code>student_tests.json</code> with a few tests per question (run them with <code>python3 run_tests.py</code>). Work in your own IDE (CLion, VS Code, …), then upload each <code>' + trackOf(id).file + 'N.c</code> inside the exam.</p>' +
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
        '<label class="check"><input type="checkbox" id="opt-real"><span><b>Realistic autograder wait</b><span>Results take 7–12 seconds to arrive, like Gradescope on exam day.</span></span></label>' +
        '<label class="check"><input type="checkbox" id="opt-practice"><span><b>Practice mode</b><span>Show the hidden-test score on every submission. The real exam does not.</span></span></label>' +
        '<button class="btn hl-btn" type="button" id="start" style="padding:13px 18px;font-size:15px">' + (sess ? 'Start a new attempt' : 'Start exam') + ' · <span id="start-time">' + fmtMin(base) + '</span></button>' +
        '<p class="muted" style="font-size:12.5px">' + totalTests + ' hidden tests · results stay in this browser only.</p></div></div>' +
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
        $('#sol-body').innerHTML = ex.questions.map(function (q) { return '<div style="display:grid;gap:8px"><b>Q' + q.n + ' · ' + esc(q.title_en) + '</b>' + codeBlock(q.solution, q.lang) + '</div>'; }).join('');
        highlightIn($('#sol-body'));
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
          block: $('#opt-block').checked, realistic: $('#opt-real').checked, practice: $('#opt-practice').checked,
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
  var TECH_TRACKS = { midterm: 1, final: 1, 'physics-final': 1, 'physics-midterm': 1 };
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
    if (isTech(ex)) {
      var c = COURSE_NAME[subjectOf(trackOf(ex.id).key).key];
      return '<div class="paper-head tp-head"><div class="tp-col"><b>' + (lang === 'he' ? c.he : c.en) + '</b><span dir="ltr">' + c.code + '</span></div>' +
        '<div class="tp-mark" aria-hidden="true"><b>aloo</b><span lang="ar">الوو</span></div>' +
        '<div class="tp-col tp-end"><b>' + esc(semesterText(ex, lang)) + '</b><span>' + esc(examNum(ex.id) + ' · ' + (lang === 'he' ? ex.title_he : ex.title_en)) + '</span></div>' +
        '<div class="tp-note">' + L.unofficial + '</div></div>';
    }
    return '<div class="paper-head"><span class="ph-brand"><b>aloo</b> <span lang="ar">الوو</span></span><span class="ph-exam">' + esc(examNum(ex.id) + ' · ' + (lang === 'he' ? ex.title_he : ex.title_en)) + '</span><span class="ph-note">' + L.unofficial + '</span></div>';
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
    var figs = isChoice(qq) && qq.figures && qq.figures.length ? '<div class="q-figs">' + qq.figures.map(function (src, i) { return '<img src="' + esc(src) + '" alt="' + L.q + ' ' + qq.n + ', ' + (rtl ? 'איור' : 'figure') + ' ' + (i + 1) + '" loading="lazy">'; }).join('') + '</div>' : '';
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

  // ---------------------------------------------------------------- views: workspace (submit files, like Gradescope)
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
      '<div class="ws-main"><section class="ws-q" id="qpane"></section><section class="ws-sub" id="subpane">' +
      '<div class="sub-card ed-card"><div class="ws-tools"><span class="fname" id="fname">' + srcName(id, 1) + '</span>' +
      '<button class="btn ghost sm" type="button" id="dl-code" data-dl hidden>Download as ' + srcName(id, 1) + '</button>' +
      '<button class="btn ghost sm" type="button" id="reset">Reset to skeleton</button>' +
      (editorTrack(id) ? '<button class="btn hl-btn sm" type="button" id="submit-ed">Submit</button>' : '') + '</div>' +
      '<div class="editor-host" id="editor"></div>' +
      (editorTrack(id) ? '<p class="muted drop-note" id="ed-note">Your code is saved in this browser. <b>Submit</b> ' + (isBagrut(trackOf(id).key) ? 'compiles it with the C# compiler in your browser and ' : '') + 'runs the examples and every hidden test. <span hidden id="ed-name"></span></p></div>' :
      '<p class="muted drop-note" id="ed-note">Your code is saved in this browser. To submit, download it as <b id="ed-name">' + srcName(id, 1) + '</b> and upload that file below.</p></div>') +
      '<div id="subbody" class="sub-body"></div></section></div></div>' +
      '<div id="reset-confirm" class="overlay" role="dialog" aria-modal="true" aria-labelledby="reset-h" hidden><div class="dialog"><h2 id="reset-h">Reset this question?</h2><p class="muted">Your code for this question is replaced by the original skeleton. Submissions are kept.</p><div class="row"><button class="btn" type="button" id="reset-no">Cancel</button><button class="btn danger" type="button" id="reset-yes">Reset to skeleton</button></div></div></div>';
    setView(html, 'exams');
    // Exam day: only the paper, the timer and the answer panel; the site's bar, motto and footer step aside.
    document.documentElement.classList.add('exam-mode');
    onCleanup(function () { document.documentElement.classList.remove('exam-mode'); });
    liveSessions[id] = sess;
    onCleanup(function () { delete liveSessions[id]; });
    // ---- the code editor: one document per question; a typed draft wins over the skeleton, an empty draft is no draft
    var csMode = ex.questions.some(isCs), docs = {}, editor = makeEditor($('#editor'), '', { mode: csMode ? 'text/x-csharp' : 'text/x-csrc' });
    if (csMode) warmCs();
    ex.questions.forEach(function (qq) {
      var saved = store.get(draftKey(id, qq.n), null);
      var text = typeof saved === 'string' && saved.trim() && codeFits(saved, qq) ? saved : qq.skeleton;
      docs[qq.n] = editor.cm ? CodeMirror.Doc(text, isCs(qq) ? 'text/x-csharp' : 'text/x-csrc') : text;
    });
    var saveTimer = null, loaded = 0;   // loaded: the question whose code is in the editor (none yet: never save the empty start state over a draft)
    editor.onChange(function () {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { if (loaded) saveDraft(draftKey(id, loaded), editor.get()); }, 400);
    });
    function flushDraft() { clearTimeout(saveTimer); if (loaded) saveDraft(draftKey(id, loaded), editor.get()); }
    function showCode(n) {
      if (loaded) { if (!editor.cm) docs[loaded] = editor.get(); else saveDraft(draftKey(id, loaded), editor.get()); }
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
      cur = n;
      var s = curSession(); s.cur = n; saveSession(s);
      var choice = isChoice(q());
      $('.ed-card').hidden = choice;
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
        (onClaude() ? '' : '<a class="btn ghost sm" id="pdf-link" href="' + pdfLink(ex, l) + '" target="_blank" rel="noopener">PDF</a>') + '</div>' + paperHtml(ex, q(), l, true);
      $$('#qpane [data-lang]').forEach(function (b) { b.addEventListener('click', function () { prefs.lang = b.dataset.lang; savePrefs(); renderQuestion(); }); });
    }

    // ---- the submission panel
    function renderSubmit(running) {
      if (isChoice(q())) { renderSheet(); return; }
      var cs = curSession(), subs = cs.subs[cur] || [], rec = null, name = expectedName();
      subs.forEach(function (x) { if (!rec || x.t === shown[cur]) rec = x; });
      var isCode = editorTrack(id), ide = isCs(q());   // ide: a Bagrut answer can also be written in Visual Studio and uploaded
      var drop = '<div class="drop" id="drop"><p>Drop <b>' + name + '</b> here, or</p><button class="btn hl-btn" type="button" id="upload">Upload ' + name + '</button><input type="file" id="file-in" class="sr" accept="' + (ide ? '.cs' : '.c,text/x-csrc') + ',text/plain" aria-label="Choose ' + name + ' to submit"></div>' +
        '<p class="muted drop-note' + (notes[cur] && notes[cur].bad ? ' bad' : '') + '" id="drop-msg" role="status">' + (notes[cur] ? esc(notes[cur].msg) : ide ? 'Graded exactly like Submit: compiled in your browser, then the examples and every hidden test.' : cs.practice ? 'Practice mode: each submission also runs the hidden tests.' : 'Each submission runs compilation and the examples. Hidden tests are graded when the exam ends. Submit as often as you like: the last submission counts.') + '</p>';
      var h = isCode ? '' : '<div class="sub-card"><h3>Starter files</h3><p class="muted">Edit your solution in your own IDE (CLion, VS Code, …) and upload the file here.</p><div class="row-btns">' +
        '<button class="btn sm" type="button" id="dl-zip" data-dl hidden>Download starter files (.zip)</button><button class="btn sm" type="button" id="dl-one" data-dl hidden>Download ' + name + '</button></div></div>' +
        '<div class="sub-card"><h3>Submit ' + name + '</h3>' + drop + '</div>';
      h += '<div class="sub-card sub-results" id="results">' + (running || (rec ? '' : '<p class="muted" style="padding:14px">No submission for Q' + cur + ' yet.</p>')) + '</div>';
      if (ide) h += '<div class="sub-card ide-card" id="ide"><h3>Solving in Visual Studio?</h3><p class="muted">Download the skeleton, write your answer above the line <code>// ---- Given …</code> (your project needs <code>Unit4.CollectionsLib</code>, as in class), and upload <b>' + name + '</b> here. ' +
        'A ' + name + ' from your own project works too: your class’s methods are graded with the skeleton’s <code>Main</code>.</p>' +
        '<div class="row-btns"><button class="btn sm" type="button" id="dl-one" data-dl hidden>Download the skeleton (' + name + ')</button></div>' + drop + '</div>';
      h += '<div class="sub-card" id="history"></div>';
      $('#subbody').innerHTML = h;
      refreshDl();
      if (!running && rec) { $('#results').innerHTML = gradeReportHtml(q(), rec, name, !!cs.practice, { no: subs.indexOf(rec) + 1, count: subs.length, total: practiceTotal() }); }
      renderHistory(subs, cs);
      if (isCode && !ide) return;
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
        }).join('') + '</tbody></table></div>' : '<p class="muted">Nothing submitted for Q' + cur + ' yet. Your last submission is graded on all hidden tests when the exam ends.</p>');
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
    function say(msg, bad) { notes[cur] = { msg: msg, bad: !!bad }; var m = $('#drop-msg'); if (m) { m.textContent = msg; m.classList.toggle('bad', !!bad); } }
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
        say(file.name === fn ? 'Received ' + file.name + '.' : 'Received ' + file.name + '. The file you should submit is called ' + fn + '; it was graded anyway.');
        runSubmission(n, qq, src, file, fn, s, note);
      }, function (err) { say(err.message, true); });
    }
    // note: how the code was read (a Visual Studio file adopted into the skeleton), shown with its results
    function runSubmission(n, qq, src, file, fn, s, note) {
      $('#results').innerHTML = '<div style="padding:16px;display:grid;gap:12px"><b>Autograder running</b><div class="steps" id="steps"><div class="on">Submission received</div><div>Building ' + esc(fn) + '</div><div>Running tests</div><div>Collecting results</div></div><div class="progress"><i id="sub-prog"></i></div></div>';
      var minWait = s.realistic ? 7000 + Math.random() * 5000 : 0, t0 = Date.now();
      function step(k) { $$('#steps div').forEach(function (d, i) { d.className = i < k ? 'done' : i === k ? 'on' : ''; }); }
      var record = { t: Date.now(), code: src, fileName: file.name, size: file.size, compileOk: false, exPassed: 0, exTotal: qq.examples.length, exr: [], rules: [], compileErr: '', error: '' };
      if (note) record.note = note;
      var cs = isCs(qq), g = graderFor(qq);
      var report = { compile: null, ex: [], hidden: null, rules: cs ? csRulesCheck(src, qq.skeleton, qq) : rulesCheck(src, qq.skeleton, qq) };
      var loopZero = cs ? csZero(src, qq) : !!(qq.no_loops && usesLoop(src, qq.skeleton));
      setTimeout(function () { step(1); if (cs && !g.warm) { var d = $$('#steps div')[1]; if (d) d.textContent = 'Loading the C# compiler (the first time takes a few seconds)'; } }, 250);
      pendingSubmit = g.compile(cs ? csGraded(src, qq.skeleton) : src, fn).then(function (c) {
        report.compile = c;
        if (!c.ok) return;
        record.compileOk = true;
        step(2);
        var inputs = qq.examples.map(function (e) { return e.input; });
        var hiddenIdx = s.practice ? qq.tests.map(function (t) { return t.i; }) : [];
        var all = inputs.concat(hiddenIdx), done = 0;
        return g.run(c.wasm, all, { budget: Q_BUDGET_MS, onResult: function () { done++; var p = $('#sub-prog'); if (p) p.style.width = (done / all.length * 100) + '%'; } }).then(function (rs) {
          report.ex = qq.examples.map(function (e, i) { return { r: rs[i], v: verdictOf(rs[i], e.output) }; });
          record.exPassed = report.ex.filter(function (x) { return x.v.ok; }).length;
          if (s.practice) {
            var hr = rs.slice(inputs.length), passed = 0, idk = true;
            hr.forEach(function (r, i) { if (verdictOf(r, qq.tests[i].o).ok) passed++; if (!r || normOut(r.out) !== IDK) idk = false; });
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
        toast('Q' + n + ' submitted' + (record.compileOk ? ' · examples ' + record.exPassed + '/' + record.exTotal : ' · compilation failed'));
      });
    }

    // ---- chrome: tabs, finish, the bell
    $$('.qtab').forEach(function (t) { t.addEventListener('click', function () { selectQ(+t.dataset.q); }); });
    $$('.ws-mobile-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { $(b.dataset.pane === 'sub' ? '#subpane' : '#qpane').scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' }); });
    });
    $('#finish').addEventListener('click', function () { openFinish(ex); });
    var subEd = $('#submit-ed');
    if (subEd) subEd.addEventListener('click', function () {
      if (busy || finishing) { say('Wait for the current submission to finish.', true); return; }
      var src = editor.get(), fn = expectedName(), size = src.length, note = '';
      saveDraft(draftKey(id, cur), src);
      // a whole Visual Studio file pasted in (no "Given" line) is graded like an uploaded one; failing that, as it is
      if (isCs(q())) { var p = csPrepare(src, q().skeleton); if (!p.error) { src = p.src; note = p.note || ''; } }
      busy = true;
      delete notes[cur];   // the note under the upload box is about uploads
      runSubmission(cur, q(), src, { name: fn, size: size }, fn, curSession(), note);
    });
    $('#dl-code').addEventListener('click', function () { var t = editor.get(); saveDraft(draftKey(id, cur), t); saveSource(expectedName(), t); });
    $('#reset').addEventListener('click', function () { $('#reset-confirm').hidden = false; $('#reset-no').focus(); });
    $('#reset-no').addEventListener('click', function () { $('#reset-confirm').hidden = true; $('#reset').focus(); });
    $('#reset-yes').addEventListener('click', function () {
      var n = cur; editor.set(q().skeleton); saveDraft(draftKey(id, n), q().skeleton);
      $('#reset-confirm').hidden = true; $('#reset').focus(); toast('Q' + n + ' reset to the skeleton');
    });
    $('#reset-confirm').addEventListener('keydown', function (e) { if (e.key === 'Escape') { this.hidden = true; $('#reset').focus(); } });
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

  // The Autograder results view for one submission, in the order Gradescope shows it: header with the score, one row
  // per test (compilation, each example, the hidden tests, code rules), then the submitted code.
  function gradeReportHtml(qq, rec, fn, practice, meta) {
    var n = 1;
    function T(cls, name, right, body, open) {
      var id = 'Test ' + pad2(n++) + ' · ' + name;
      if (!body) return '<div class="test ' + cls + '"><div class="t-row"><i class="bar"></i><span class="t-name">' + esc(id) + '</span><span class="t-pts">' + right + '</span></div></div>';
      return '<details class="test ' + cls + '"' + (open ? ' open' : '') + '><summary><i class="bar"></i><span class="t-name">' + esc(id) + '</span><span class="t-pts">' + right + '</span></summary><div class="t-body">' + body + '</div></details>';
    }
    function card(pts, rows) {
      return '<div class="ag-card ag-flat"><div class="ag-head"><div><h3>Autograder results <span class="muted">· Q' + qq.n + '</span></h3>' +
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
            var idk = true;
            rs.forEach(function (r, k) {
              var v = verdictOf(r, q.tests[k].o);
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
            '<details><summary>Model solution</summary><div class="inner">' + codeBlock(qq.solution, qq.lang) + '</div></details></article>';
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
      '<div class="panel" style="padding:0;margin-top:22px;overflow:hidden"><div class="ws-tools"><span class="fname">main.c</span><label class="btn ghost sm">Load file<input type="file" accept=".c,.txt,text/plain" id="pg-file" class="sr"></label><button class="btn ghost sm" type="button" id="pg-copy">Copy</button><button class="btn hl-btn sm" type="button" id="pg-run">Run <kbd>⌘↵</kbd></button></div>' +
      '<div class="editor-host" id="pg-editor" style="height:min(56dvh,520px)"></div>' +
      '<div class="console" style="border-top:1px solid var(--line)"><div class="io"><span class="io-lbl">Input (stdin)</span><textarea class="input" id="pg-in" aria-label="Program input (stdin)" rows="5" spellcheck="false">4\n3 1 4 1</textarea></div><div class="io" id="pg-out"><span class="io-lbl">Output</span><pre class="muted">Press Run.</pre></div></div></div></div>', 'playground');
    ensureCM().then(function () {
    if (!$('#pg-editor')) return;   // the student already left this page
    var ed = makeEditor($('#pg-editor'), store.get('playground', PLAY_DEFAULT), { keys: { 'Cmd-Enter': run, 'Ctrl-Enter': run } });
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
  function viewHistory() {
    var all = allAttempts().reverse();
    setView('<div class="wrap page"><span class="eyebrow">Your record</span><h1 style="margin-top:8px">History</h1><p class="muted" style="margin-top:10px">Every finished attempt in this browser. Nothing is sent anywhere.</p>' +
      (all.length ? '<div class="panel table-scroll" style="margin-top:22px"><table class="prose" style="margin:0"><thead><tr><th>Finished</th><th>Exam</th><th>Mode</th><th>Questions</th><th>Total</th><th></th></tr></thead><tbody>' +
        all.map(function (a) {
          return '<tr><td class="tnum">' + esc(fmtDate(a.finishedAt)) + '</td><td>' + esc(examLabel(a.exam)) + '</td><td>' + (a.practice ? 'practice' : a.allowance ? fmtMin(a.allowance) + ' h' : 'untimed') + '</td>' +
            '<td class="tnum">' + a.q.map(function (r) { return round1(r.score); }).join(' · ') + '</td>' +
            '<td class="tnum"><b>' + round1(a.total) + '</b></td><td><a class="btn ghost sm" href="#' + esc(a.exam) + '-r' + esc(a.id) + '">Open</a></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="panel" style="margin-top:22px"><p>No finished exams yet.</p><p style="margin-top:12px"><a class="btn primary" href="#' + FIRST_EXAM + '">Start with a warm-up</a></p></div>') + '</div>', 'history');
  }

  // ---------------------------------------------------------------- views: info + legal
  var UPDATED = '9 December 2026';
  function legal(title, eyebrow, body) {
    setView('<div class="wrap page"><span class="eyebrow">' + esc(eyebrow) + '</span><h1 style="margin-top:8px">' + esc(title) + '</h1><div class="prose">' + body + '</div></div>', '');
  }
  function viewHow() {
    legal('How grading works', 'The autograder', '' +
      '<p>aloo copies the way the course grades the midterm: you get a C skeleton per question, implement one function, and an autograder compares what your program prints with the expected output on many hidden inputs.</p>' +
      '<h2>When you submit</h2><ul><li><b>Compilation.</b> Your file is compiled by a real C compiler (xcc, compiled to WebAssembly) inside your browser. Errors link to the line.</li><li><b>Examples.</b> The examples from the question run, and on a failure you see your output next to the expected one, with the first differing character marked.</li><li><b>Code rules.</b> A static check flags library calls other than printf/scanf, global or static variables, and a changed <code>main</code>. In the real exam these lose points in the manual review, so here they are warnings.</li><li><b>Hidden tests</b> stay hidden until you finish, as on exam day. Turn on practice mode to see the hidden score after each submission.</li></ul>' +
      '<h2>When you finish (or the bell rings)</h2><ul><li>Your <b>last submission</b> of each question runs on all of its hidden tests (about 200 per question).</li><li>Score per question = points × passed ÷ total.</li><li>A program that prints exactly <code>I_dont_know</code> on every test gets <b>20%</b> of the question, like uncommenting <code>printIDontKnow()</code> in the real exam.</li><li>Each hidden test has a ' + TEST_TL_MS / 1000 + '-second limit and each question gets ' + Q_BUDGET_MS / 1000 + ' seconds in total. Infinite loops are stopped and counted as failed; once a question\u2019s budget is spent, its remaining tests count as timeouts.</li><li>Output is compared exactly, except that trailing spaces and trailing newlines are ignored.</li></ul>' +
      '<h2>Finals, interviews, alooCode, predicted exams and physics</h2><ul><li><b>Finals</b> have four questions and three hours. Question 1 is the complexity question, answered on an answer sheet: for every part you pick one letter from the answer table, and every part is an equal share of its points. A recursion-only question gives 0 to a submission that uses a loop, as the course does.</li><li><b>Interview rounds</b> have two problems and 45 minutes. Each problem shows the companies candidates report it at; that comes from public reports, not from the companies.</li><li><b>alooCode</b> is a list of single problems by level (Easy, Medium, Hard) and topic, like LeetCode. A problem opens in the editor; <b>Submit</b> runs its examples and every hidden test, as often as you like, and a solved problem gets a tick.</li><li><b>Predicted exams</b> are built on the surviving skeletons of a midterm whose questions we did not have. When a question says the array must not be changed, a change is flagged like the other code rules, because the output cannot show it.</li><li><b>Physics 1M finals</b> are the real Technion multiple-choice papers: you mark one option per question on the answer sheet, and the score is the share of right answers. Your answers stay in this browser; the solutions open on the results page.</li><li>Every question names its source: Claude (written for aloo), Technion (a past exam, retold), Bagrut 899381 (a past Bagrut paper, retold) or LeetCode (a well-known problem, retold).</li></ul>' +
      '<h2>Bagrut CS (C#)</h2><ul><li>Bagrut questions are in <b>C#</b> with the course\u2019s <code>Unit4.CollectionsLib</code> classes (<code>Node&lt;T&gt;</code>, <code>Queue&lt;T&gt;</code>, <code>Stack&lt;T&gt;</code>). A question opens in the editor with the method header as the paper prints it; you write above the line <code>' + esc(CS_GIVEN) + '</code>. Below it are <code>Main</code>, which reads a test and prints the result, and any method the question gives you (like <code>Size</code>).</li>' +
      '<li><b>Submit</b> compiles your code with the real C# compiler (Roslyn, from .NET 8) running in your browser, then runs the examples and about 200 hidden tests. The first submission loads the compiler (about 8 MB, once; your browser keeps it).</li>' +
      '<li><b>Solving in Visual Studio?</b> Under the results, download the skeleton as <code>Program.cs</code>, write your answer in a project that references <code>Unit4.CollectionsLib</code> (as in class), and upload the file: it is graded exactly like Submit. A <code>Program.cs</code> from your own project works too (its namespace, its <code>Main</code> and the usings Visual Studio adds don\u2019t matter): your class\u2019s methods are graded with the skeleton\u2019s <code>Main</code> and the methods the question gives, and the report shows the exact code graded. The file is read in your browser and never sent anywhere.</li>' +
      '<li>Grading always uses the original given code: a change below the line does not count.</li>' +
      '<li>A broken rule costs the whole question, as on the paper: a question that forbids arrays and linked lists gives 0 to code that uses <code>[]</code>, a <code>List</code> or <code>Node</code>.</li>' +
      '<li><b>Recursion is traced, not written.</b> A trace question prints a recursive method and asks, part by part, what a call returns, what the chain or queue is after it, what the method does or its complexity; you choose one answer per part on the answer sheet, and each part is an equal share of the points.</li>' +
      '<li>Two tabs: <b>Practice</b> holds questions written for aloo, and <b>Bagrut papers</b> holds questions retold from real papers, each with its sitting and question number.</li>' +
      '<li>When a question says the queue or the chain must be kept, the program prints it after your method returns, so a changed structure fails the test.</li>' +
      '<li>The skeleton as given, and an answer that prints the same result on every test while the tests expect different results (like <code>return false;</code>), get 0.</li>' +
      '<li>When a question demands a time complexity (like O(N)), some hidden tests are big enough that a slower solution runs out of time on them and loses them.</li>' +
      '<li>Levels 1 (warm-up) and 2 build up to level 3, the level of a Bagrut question; level 4 is harder than the paper. Level 3 is calibrated on the Ministry of Education\u2019s papers from 2016 to 2024, and a question marked \u201cBagrut 899381, adapted\u201d retells one of them.</li></ul>' +
      '<h2>How the tests were made</h2><p>Every question has a model solution, a test generator that starts with hand-written edge cases, and a set of deliberately buggy solutions (off-by-one, overflow, wrong tie-breaking…). The build checks that each buggy version fails at least one hidden test, and that the model solution gives the same output under gcc (with AddressSanitizer and UBSan) and under the in-browser compiler.</p>' +
      '<h2>Differences from gcc you should know</h2><ul><li><b>Complexity is not measured.</b> When a question asks for <code>O(n)</code> time or <code>O(1)</code> memory, the autograder only checks the answers: the hidden tests have at most a few thousand elements, so a slower solution can still pass them. The real course would deduct for it in the manual review, so write the efficient version.</li><li><code>long</code> is 32 bits here (WebAssembly). Use <code>long long</code> for 64-bit values, as the course does.</li><li>Dereferencing <code>NULL</code> does not crash in WebAssembly; it reads memory address 0. Out-of-bounds array access also rarely crashes. Do not rely on a crash to find these bugs.</li><li>Division by zero and runaway recursion are reported as runtime errors.</li></ul>');
  }
  // Which host serves this page decides what the Privacy page says about hosting.
  function onClaude() { return !!(window.claude && typeof window.claude.use === 'function'); }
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
    legal('Privacy Policy', 'Last updated ' + UPDATED, '' +
      '<p>aloo (“we”) is a free practice tool for students of the Technion course 234114/234117. This policy explains what happens to your information when you use it. The short version: your code and your results never leave your device.</p>' +
      '<h2>What we collect</h2><p>Nothing. aloo has no accounts, no server of its own, no analytics and no advertising. The C and C# compilers and the grader run entirely inside your browser.</p>' +
      '<h2>What stays on your device</h2><p>To keep your work between visits, aloo saves the following in your browser’s local storage, on your device only:</p><ul><li>the code in the Compiler page;</li><li>an exam in progress (start time, settings, and the files you uploaded as submissions);</li><li>finished attempts (scores, failed test numbers, your submitted files);</li><li>your preferences (statement language, theme);</li><li>a cached copy of the compiled C compiler (an IndexedDB database named <code>aloo-cc</code>), so that repeat visits start faster. It holds no personal data.</li></ul><p>The C# compiler for Bagrut questions (about 8 MB) is downloaded from this site the first time you submit one, and kept only in your browser\u2019s ordinary download cache, like any other file of the site.</p><p>We cannot see, read or recover this data. You can delete it at any time on the <a href="#cookies">Cookies &amp; storage</a> page, or by clearing your browser’s site data.</p>' +
      '<h2>Hosting and third parties</h2><ul>' + hostingItem() + '' + fontsItem() + '<li><b>Editor scripts.</b> The code editor (CodeMirror) loads from cdnjs, operated by Cloudflare. See <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener">Cloudflare’s Privacy Policy</a>.</li></ul>' +
      '<h2>Children</h2><p>aloo is meant for university students and does not knowingly collect information from anyone.</p>' +
      '<h2>Changes</h2><p>If this policy changes, the date at the top changes too. Material changes will be noted on the home page.</p>' +
      '<h2>Contact</h2><p>Questions about privacy: open an issue or message the developer on <a href="' + esc(DEV.github) + '" target="_blank" rel="noopener">GitHub</a>.</p>');
  }
  function viewTerms() {
    legal('Terms of Use', 'Last updated ' + UPDATED, '' +
      '<p>By using aloo you agree to these terms. If you do not agree, please do not use the site.</p>' +
      '<h2>What aloo is</h2><p>aloo is an independent, free practice tool. It is <b>not affiliated with, endorsed by or connected to</b> the Technion – Israel Institute of Technology, its Faculty of Computer Science, Gradescope or Turnitin, or Graderscoop. Course numbers are mentioned only to describe what the practice material is for.</p>' +
      '<h2>Practice only</h2><ul><li>Scores on aloo are estimates produced by automated tests. They are not official grades and do not predict your grade in any course.</li><li>Every question names its source. Questions marked “Claude” were written for aloo. Questions marked “Technion” retell questions from past Technion final exams that students practise with; they are rewritten, not copied. Questions marked “Bagrut 899381” retell questions from past Israeli Bagrut papers in computer science, which the Ministry of Education publishes; they are rewritten, not copied, and aloo is not connected to the Ministry. Questions marked “LeetCode” retell well-known interview problems in aloo’s own words, and the companies shown are the ones candidates commonly report, not official information. Predicted exams are informed guesses. None of them is a leaked or unpublished exam question.</li><li>Do not use aloo, or any other unauthorised aid, during a real exam. Follow your course’s academic-integrity rules.</li></ul>' +
      '<h2>Acceptable use</h2><p>Use aloo for learning. Do not try to disrupt the site, overload the host, or use it to run code meant to harm others. Code you run executes inside your own browser sandbox.</p>' +
      '<h2>Content and licences</h2><ul><li>Exam questions, tests, solutions and site design © 2026 ' + esc(DEV.name) + '. You may use them for personal study and share links to the site.</li><li>The in-browser C compiler is <a href="https://github.com/tyfkda/xcc" target="_blank" rel="noopener">xcc</a> by tyfkda, used under the MIT License. The in-browser C# compiler is <a href="https://github.com/dotnet/roslyn" target="_blank" rel="noopener">Roslyn</a> on the <a href="https://github.com/dotnet/runtime" target="_blank" rel="noopener">.NET runtime</a>, both by the .NET Foundation and used under the MIT License. The editor is <a href="https://codemirror.net/5/" target="_blank" rel="noopener">CodeMirror 5</a>, MIT License.</li><li>Code you write is yours.</li></ul>' +
      '<h2>No warranty</h2><p>aloo is provided “as is”, without warranties of any kind. Tests or solutions may contain mistakes; if you find one, please report it on GitHub. To the extent permitted by law, the developer is not liable for any loss arising from your use of the site, including lost work stored in your browser.</p>' +
      '<h2>Changes</h2><p>These terms may be updated; the date above shows the latest version. Continuing to use aloo after a change means you accept the updated terms.</p>');
  }
  function viewCookies() {
    var keys = store.keys();
    legal('Cookies & storage', 'Last updated ' + UPDATED, '' +
      '<p><b>aloo sets no cookies.</b> It does not use tracking pixels, analytics or advertising identifiers.</p>' +
      '<h2>Local storage</h2><p>aloo uses your browser’s local storage, which is not sent to any server, to remember your work:</p>' +
      '<div class="table-scroll"><table><thead><tr><th>Key</th><th>Purpose</th><th>Kept until</th></tr></thead><tbody>' +
      '<tr><td><code>aloo.session.*</code></td><td>An exam in progress: timer, settings, the files you uploaded</td><td>You finish or discard the exam</td></tr>' +
      '<tr><td><code>aloo.draft.*</code></td><td>Your code for each exam question, as you type it in the exam editor</td><td>You finish or discard the exam</td></tr>' +
      '<tr><td><code>aloo.attempts</code></td><td>Finished attempts and scores (last 60)</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo.playground</code></td><td>Code in the C compiler page</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo.prefs</code></td><td>Statement language and theme</td><td>You clear it</td></tr>' +
      '<tr><td><code>aloo-cc</code> (IndexedDB)</td><td>The compiled C compiler, cached so the next visit starts faster (no personal data)</td><td>The compiler is updated, or you clear it</td></tr></tbody></table></div>' +
      '<h2>Third parties</h2><p>' + (onClaude() ? 'The host (claude.ai) may use its own cookies to serve and secure the page, under its own policies.' : 'GitHub Pages, which hosts this site, sets no cookies on its pages.') + ' ' + (onClaude() ? 'Google Fonts and cdnjs' : 'cdnjs (the code editor script)') + ' serve files only; see the <a href="#privacy">Privacy Policy</a>.</p>' +
      '<h2>Delete your data</h2><p>This browser currently holds <b class="tnum" id="key-count">' + keys.length + '</b> aloo item' + (keys.length === 1 ? '' : 's') + '.</p><p><button class="btn danger" type="button" id="wipe">Delete all aloo data in this browser</button></p><div id="wipe-confirm" hidden><p>This deletes your drafts, exams in progress and history. It cannot be undone.</p><p style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn danger" type="button" id="wipe-yes">Delete everything</button><button class="btn" type="button" id="wipe-no">Cancel</button></p></div>');
    $('#wipe').addEventListener('click', function () { $('#wipe-confirm').hidden = false; });
    $('#wipe-no').addEventListener('click', function () { $('#wipe-confirm').hidden = true; });
    $('#wipe-yes').addEventListener('click', function () { store.clear(); try { indexedDB.deleteDatabase('aloo-cc'); } catch (e) { /* ignore */ } prefs = { lang: 'he' }; $('#key-count').textContent = '0'; $('#wipe-confirm').hidden = true; toast('All aloo data deleted from this browser'); });
  }

  // ---------------------------------------------------------------- router
  var BASE_TITLE = document.title;
  var PAGE_TITLES = { exams: 'Midterms', finals: 'Finals', interviews: 'Interviews', code: 'alooCode', bagrut: 'Bagrut CS (C#) practice', 'bagrut-papers': 'Bagrut CS (C#) papers', physics: 'Physics 1M finals', 'physics-midterms': 'Physics 1M midterms', playground: 'C compiler', history: 'History', how: 'How grading works', privacy: 'Privacy Policy', terms: 'Terms of Use', cookies: 'Cookies & storage' };
  function route() {
    var h = (location.hash || '').replace(/^#/, '') || 'home', m;
    var em = h.match(new RegExp('^(' + EXAM_RE + ')(-live|-r\\d+)?$'));
    document.title = em ? examLabel(em[1]) + (em[2] === '-live' ? ' (in progress)' : em[2] ? ' results' : '') + ' · aloo' : PAGE_TITLES[h] ? PAGE_TITLES[h] + ' · aloo' : BASE_TITLE;
    if (h === 'home') return viewHome(false);
    if (h === 'exams') return viewHome(true, 'midterm');
    if (h === 'finals') return viewHome(true, 'final');
    if (h === 'interviews') return viewHome(true, 'interview');
    if (h === 'code') return viewHome(true, 'code');
    if (h === 'bagrut') return viewHome(true, 'bagrut');
    if (h === 'bagrut-papers') return viewHome(true, 'bagrut-papers');
    if (h === 'physics') return viewHome(true, 'physics-final');
    if (h === 'physics-midterms') return viewHome(true, 'physics-midterm');
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')$')))) return viewLobby(m[1]);
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')-live$')))) return viewWorkspace(m[1]);
    if ((m = h.match(new RegExp('^(' + EXAM_RE + ')-r(\\d+)$')))) return viewResult(m[1], m[2]);
    if ((m = h.match(new RegExp('^print-(' + EXAM_RE + ')-(he|en)(?:-(\\d+))?$')))) return viewPrint(m[1], m[2], +m[3] || 0);
    if (h === 'playground') return viewPlayground();
    if (h === 'history') return viewHistory();
    if (h === 'how') return viewHow();
    if (h === 'privacy') return viewPrivacy();
    if (h === 'terms') return viewTerms();
    if (h === 'cookies') return viewCookies();
    return viewHome(false);
  }

  // ---------------------------------------------------------------- chrome: motto, theme, footer
  function startMottos() {
    var line = $('#motto-line'), i = Math.floor(Math.random() * MOTTOS.length), timer = null, paused = false;
    function show(k, animate) {
      var mt = MOTTOS[k];
      var old = $('span', line);
      var span = document.createElement('span');
      span.lang = mt[0]; span.dir = mt[0] === 'en' ? 'ltr' : 'rtl'; span.textContent = mt[1];
      if (animate && old) { old.classList.add('out'); setTimeout(function () { old.remove(); }, 420); span.classList.add('in'); }
      else if (old) old.remove();
      line.appendChild(span);
    }
    function next() { i = (i + 1) % MOTTOS.length; show(i, true); }
    show(i, false);
    function loop() { clearInterval(timer); timer = setInterval(function () { if (!paused && !document.hidden) next(); }, 6500); }
    loop();
    $('#motto-next').addEventListener('click', function () { next(); loop(); });
    line.addEventListener('mouseenter', function () { paused = true; });
    line.addEventListener('mouseleave', function () { paused = false; });
  }
  function applyTheme() {
    if (prefs.theme === 'dark' || prefs.theme === 'light') document.documentElement.setAttribute('data-theme', prefs.theme);
  }
  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function boot() {
    $('#brand-logo').innerHTML = LOGO;
    $('#dev-link').href = DEV.github; $('#dev-name').textContent = DEV.name;
    $('#year').textContent = '2026';
    applyTheme();
    $('#theme-btn').addEventListener('click', function () {
      prefs.theme = isDark() ? 'light' : 'dark'; savePrefs(); applyTheme();
    });
    startMottos();
    initDownloads();
    window.addEventListener('hashchange', route);
    route();
    setTimeout(ringLogo, 300);
    try { warmCompiler(); } catch (e) { setCC('error', 'Compiler unavailable'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
