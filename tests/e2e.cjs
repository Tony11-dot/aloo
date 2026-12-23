#!/usr/bin/env node
// End-to-end browser tests against public/ (the deployable site).
//   node tests/e2e.cjs            all checks, every exam
//   node tests/e2e.cjs --quick    all checks, a few exams only
//   BASE_URL=https://tony11-dot.github.io/aloo/ node tests/e2e.cjs --quick   (test a live deployment)
// Needs Playwright with Chromium: npm install && npx playwright install chromium
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PUBLIC = path.join(__dirname, '..', 'public');
const QUICK = process.argv.includes('--quick');
const EXAM_COUNT = fs.readdirSync(path.join(__dirname, '..', 'content')).filter((d) => /^(?:[efhiqyz]\d\d|[pbr]\d{3})$/.test(d)).length;
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.c': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(PUBLIC, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
      if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
  if (!ok) failures++;
}

(async () => {
  const local = process.env.BASE_URL ? null : await serve();
  const BASE = process.env.BASE_URL || local.url;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  const cspViolations = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) cspViolations.push(m.text().slice(0, 140)); });
  const cm = (code) => page.evaluate((c) => document.querySelector('.CodeMirror').CodeMirror.setValue(c), code);   // the Compiler page only
  // Exam submissions are file uploads: choose mt_qN.c in the question's submission panel and wait for the results view.
  const resultsDone = (p, n) => p.waitForFunction((n) => { const d = document.querySelector('#results'); return d && d.textContent.includes('Results · Q' + n) && !d.textContent.includes('Grading your code'); }, n, { timeout: 90000 });
  const upload = async (p, n, code, name) => { await p.setInputFiles('#file-in', { name: name || `mt_q${n}.c`, mimeType: 'text/plain', buffer: Buffer.from(code) }); await resultsDone(p, n); };
  const startExam = async (p, base, id, practice) => { await p.goto(base + '#' + id); await p.waitForSelector('#start'); if (practice) await p.check('#opt-practice'); await p.click('#start'); await p.waitForSelector('#upload, .answer-sheet, .omr'); };

  // --- home + compiler warm-up
  await page.goto(BASE + '#home', { waitUntil: 'networkidle' });
  await page.waitForSelector('.booklet:not(.skeleton)', { timeout: 20000 });
  await page.waitForFunction(() => document.querySelector('#cc-chip').dataset.state !== 'loading', null, { timeout: 40000 });
  const chip = await page.$eval('#cc-chip', (e) => e.dataset.state);
  const index = await (await fetch(BASE + 'exams/index.json')).json();
  const cards = await page.$$eval('.booklet:not(.skeleton)', (x) => x.length);
  check('home: compiler ready', chip === 'ready', chip);
  const inTrack = (c) => index.exams.filter((e) => e.id[0] === c).length;
  check('home: the midterm shelf shows every midterm', cards === inTrack('e'), `${cards}/${inTrack('e')}`);
  for (const [t, c] of [['final', 'f'], ['interview', 'i']]) {
    await page.click(`#track-seg button[data-t="${t}"]`);
    const n = await page.$$eval('.booklet:not(.skeleton)', (x) => x.length);
    const hash = await page.evaluate(() => location.hash);
    check(`home: the ${t} tab shows every ${t} and its address`, n === inTrack(c) && hash === (t === 'final' ? '#finals' : '#interviews'), `${n}/${inTrack(c)} ${hash}`);
  }
  if (inTrack('p')) {
    await page.click('#track-seg button[data-t="code"]');
    const rows = await page.$$eval('.code-table tbody tr', (x) => x.length);
    check('home: the alooCode tab lists every problem with its level', rows === inTrack('p') && (await page.evaluate(() => location.hash)) === '#code', `${rows}/${inTrack('p')}`);
  }
  if (inTrack('b')) {
    // Bagrut CS (C#): two tabs, the practice questions written for aloo (b) and the questions from real papers (r)
    await page.goto(BASE + '#bagrut'); await page.waitForSelector('.code-table tbody tr', { timeout: 20000 });
    const rows = await page.$$eval('.code-table tbody tr', (x) => x.length);
    const tabs = await page.$$eval('#track-seg button', (x) => x.map((b) => b.textContent.trim()));
    check('home: the Bagrut CS (C#) practice tab lists every practice question, next to a Bagrut papers tab', rows === inTrack('b') && tabs.join('|') === 'Practice|Bagrut papers', `${rows}/${inTrack('b')} ${tabs.join('|')}`);
    const srcB = index.exams.filter((e) => e.id[0] === 'b').every((e) => e.questions.every((q) => !/bagrut/i.test(q.source || '')));
    check('home: no practice question is from a Bagrut paper', srcB);
    if (inTrack('r')) {
      await page.click('#track-seg button[data-t="bagrut-papers"]'); await page.waitForTimeout(200);
      const rr = await page.$$eval('.code-table tbody tr', (x) => x.length);
      const srcR = index.exams.filter((e) => e.id[0] === 'r').every((e) => e.questions.every((q) => /bagrut/i.test(q.source || '') && q.source_ref));
      check('home: the Bagrut papers tab lists every question from a real paper, each with its sitting', rr === inTrack('r') && srcR && (await page.evaluate(() => location.hash)) === '#bagrut-papers', `${rr}/${inTrack('r')} ${srcR}`);
    }
    await page.goto(BASE + '#home'); await page.waitForSelector('.booklet:not(.skeleton)');
  }
  if (inTrack('y')) {
    await page.click('#subj-seg button[data-s="physics"]');
    const tb = await page.$('#track-seg button[data-t="physics-final"]');
    if (tb && await tb.isVisible()) await tb.click();
    const n = await page.$$eval('.booklet:not(.skeleton)', (x) => x.length);
    check('home: the Physics 1M subject shows every physics final', n === inTrack('y') && (await page.evaluate(() => location.hash)) === '#physics', `${n}/${inTrack('y')}`);
  }
  {
    const srcOk = index.exams.every((e) => e.questions.every((q) => typeof q.source === 'string' && q.source && (e.id[0] !== 'i' || (q.companies && q.companies.length))));
    check('every question in the index names its source (and interview questions their companies)', srcOk);
  }
  {
    // categories (Predicted, Midterm Winter 2026): a filter on the midterm shelf, a badge on each card, the note in the lobby
    const NOTES = { 'predicted': /informed guesses, not the real questions/, 'midterm-winter-2026': /The real midterm, winter 2026\/27/ };
    for (const cat of Object.keys(NOTES)) {
      const inCat = index.exams.filter((e) => e.category === cat);
      if (!inCat.length) continue;
      await page.goto(BASE + '#exams'); await page.waitForSelector('.booklet:not(.skeleton)');
      const btn = await page.$(`#diff-seg button[data-d="cat:${cat}"]`);
      if (btn) await btn.click();
      const shown = await page.$$eval('.booklet:not(.skeleton)', (x) => x.map((b) => !!b.querySelector('.badge-pred')));
      check(`category ${cat}: its filter shows exactly its exams, each with a badge`, !!btn && shown.length === inCat.length && shown.every(Boolean), `${shown.length}/${inCat.length}`);
      await page.goto(BASE + '#' + inCat[0].id); await page.waitForSelector('#start');
      const note = await page.$eval('#pred-note', (e) => e.textContent).catch(() => '');
      check(`category ${cat}: the lobby shows its badge and note`, NOTES[cat].test(note) && !!(await page.$('.badge-pred')), note.slice(0, 120));
    }
  }
  await page.goto(BASE + '#home'); await page.waitForSelector('.booklet:not(.skeleton)');

  // --- every exam: model solutions through the real UI must score 100
  const lastOf = (c) => { const l = index.exams.filter((e) => e.id[0] === c); return l.length ? l[l.length - 1].id : null; };
  const ids = index.exams.map((e) => e.id).filter((id) => !QUICK || ['e01', lastOf('e'), lastOf('f'), lastOf('h'), lastOf('i'), lastOf('p'), lastOf('q'), lastOf('y'), 'b001', 'r012', lastOf('b'), lastOf('r')].includes(id));
  // a homework set still open publishes its model solution only after the deadline (solutions_after): the test takes it
  // from content/, which the site never serves
  const modelOf = (id, q) => q.solution_full || fs.readFileSync(path.join(__dirname, '..', 'content', id, 'q' + q.n, 'solution.c'), 'utf8');
  for (const id of ids) {
    const ex = await (await fetch(BASE + `exams/${id}.json`)).json();
    if (id[0] === 'p' || id[0] === 'h' || id[0] === 'b' || id[0] === 'r') {
      // alooCode and Bagrut (C#): the question opens in the editor; each part's model answer is submitted from it.
      // A Bagrut trace question (multiple choice) shows the answer sheet instead: its right answers are marked.
      await page.goto(BASE + '#' + id); await page.waitForSelector(ex.questions[0].kind === 'choice' ? '.bubble' : '.CodeMirror');
      for (const q of ex.questions) {
        if (ex.questions.length > 1) { await page.click(`.qtab[data-q="${q.n}"]`); await page.waitForTimeout(150); }
        if (q.kind === 'choice') {
          for (let k = 0; k < q.parts.length; k++) await page.click(`.bubble[data-q="${q.n}"][data-k="${k}"][data-v="${Array.isArray(q.parts[k].answer) ? q.parts[k].answer[0] : q.parts[k].answer}"]`);
          continue;
        }
        await page.evaluate((src) => document.querySelector('.CodeMirror').CodeMirror.setValue(src), modelOf(id, q));
        await page.click('#submit-ed'); await resultsDone(page, q.n);
      }
    } else {
      await startExam(page, BASE, id, true);
      for (const q of ex.questions) {
        await page.click(`.qtab[data-q="${q.n}"]`);
        if (q.kind === 'choice') {
          for (let k = 0; k < q.parts.length; k++) {
            const part = q.parts[k];
            if (part.options === 'bigO') await page.selectOption(`.sheet-sel[data-q="${q.n}"][data-k="${k}"]`, String(part.answer));
            else await page.click(`.bubble[data-q="${q.n}"][data-k="${k}"][data-v="${Array.isArray(part.answer) ? part.answer[0] : part.answer}"]`);
          }
        } else await upload(page, q.n, q.solution_full, { e: 'mt_q', f: 'exam_q', i: 'interview_q' }[id[0]] + q.n + '.c');
      }
    }
    await page.click('#finish'); await page.click('#fin-yes');
    await page.waitForSelector('#score-num', { timeout: 180000 }); await page.waitForTimeout(1600);
    const score = (await page.textContent('#score-num')).trim();
    check(`exam ${id}: model solutions score 100`, score === '100', 'got ' + score);
  }

  // --- the two ways to hand in, on every code question (Tony, 14 Dec 2026: "always have the two options"): Upload file
  // sits next to Submit and grades the file exactly as Submit grades the editor's code: alooCode, homework, an exam
  for (const id of [lastOf('p'), lastOf('h'), 'e01'].filter(Boolean)) {
    const ex = await (await fetch(BASE + `exams/${id}.json`)).json(), q = ex.questions[0];
    if (id[0] === 'e') await startExam(page, BASE, id, true); else { await page.goto(BASE + '#' + id); await page.waitForSelector('.CodeMirror'); }
    const both = (await page.isVisible('#upload-ed')) && (await page.isVisible('#submit-ed'));
    const name = (await page.textContent('#fname')).trim(), before = await page.$$eval('#history [data-view]', (x) => x.length);
    const edBefore = await page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue());
    await page.setInputFiles('#file-ed', { name, mimeType: 'text/plain', buffer: Buffer.from(modelOf(id, q)) });
    await page.waitForFunction((n) => document.querySelectorAll('#history [data-view]').length > n && !/Grading your code/.test(document.querySelector('#results').textContent), before, { timeout: 90000 });
    const t = (await page.textContent('#results')).replace(/\s+/g, ' ');
    const full = q.points.toFixed(1) + ' / ' + q.points.toFixed(1);
    check(`${id}: Upload file sits next to Submit and grades the model solution as ${full}`, both && t.includes(full) && !/failed/.test(t), (both ? '' : 'no Upload file next to Submit; ') + t.slice(0, 160));
    // the uploaded file's code is in the editor (Tony, 16 Dec 2026), and Undo brings back what was there
    const edAfter = await page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue());
    const edUndone = await page.evaluate(() => { const cm = document.querySelector('.CodeMirror').CodeMirror; cm.undo(); return cm.getValue(); });
    check(`${id}: the uploaded ${name} is in the editor, and Undo brings back the code that was there`, edAfter === modelOf(id, q) && edUndone === edBefore, (edAfter === modelOf(id, q) ? '' : 'editor: ' + edAfter.slice(0, 80) + '; ') + (edUndone === edBefore ? '' : 'undo: ' + edUndone.slice(0, 80)));
    if (id[0] === 'e') { await page.click('#finish'); await page.click('#fin-yes'); await page.waitForSelector('#score-num', { timeout: 180000 }); }
  }

  // --- Bagrut grading: the paper's rules give 0 (the skeleton as given, the same answer on every test); a part graded
  // with the original given code; a wrong answer loses only the tests it fails
  if (inTrack('b')) {
    const bq = async (id) => (await (await fetch(BASE + `exams/${id}.json`)).json()).questions[0];
    const submitB = async (id, src) => {
      await page.goto(BASE + '#' + id); await page.waitForSelector('.CodeMirror');
      const before = await page.$$eval('#history [data-view]', (x) => x.length);
      await page.evaluate((c) => document.querySelector('.CodeMirror').CodeMirror.setValue(c), src);
      await page.click('#submit-ed');
      await page.waitForFunction((n) => document.querySelectorAll('#history [data-view]').length > n && !/Grading your code/.test(document.querySelector('#results').textContent), before, { timeout: 120000 });
      const t = (await page.textContent('#results')).replace(/\s+/g, ' ');
      const m = /Question 1 total ?([\d.]+) \/ 100/.exec(t);
      return { score: m ? +m[1] : NaN, text: t };
    };
    const own = (q, body) => q.skeleton.replace(/\/\/ Write your code here[^\n]*\n\s*return [^;]*;/, body);
    const q1 = await bq('b001');
    let r = await submitB('b001', q1.skeleton);
    check('Bagrut: the skeleton as given scores 0', r.score === 0 && /skeleton as it was given/.test(r.text), String(r.score));
    r = await submitB('b001', own(q1, 'return 1;'));
    check('Bagrut: the same answer on every test (return 1;) scores 0', r.score === 0 && /same answer on every hidden test/.test(r.text), String(r.score));
    const sol = q1.solution_full, cut = sol.indexOf('// ---- Given');
    r = await submitB('b001', sol.slice(0, cut) + sol.slice(cut).replace('Console.Write(CountAbove(lst, x));', 'Console.Write(42);'));
    check('Bagrut: an edited Main is ignored (graded with the original given code) and flagged', r.score === 100 && /was changed/.test(r.text), String(r.score));
    r = await submitB('b001', sol.replace('if (p.GetValue() > x) count++;', 'if (p.GetValue() >= x) count++;'));
    check('Bagrut: a wrong answer gets partial credit, not 0 or 100', r.score > 0 && r.score < 100, String(r.score));

    // A trace question: nothing to write; in practice a part's mark shows at once whether it is right
    const tid = index.exams.filter((e) => e.id[0] === 'b').map((e) => e.id).find((id) => index.exams.find((e) => e.id === id).questions.some((q) => q.kind === 'choice'));
    if (tid) {
      const tq = await bq(tid), wrong = tq.parts[0].answer === 0 ? 1 : 0;
      await page.goto(BASE + '#' + tid); await page.waitForSelector('.bubble');
      const edHidden = await page.$eval('.ed-card', (e) => e.hidden);
      await page.click(`.bubble[data-q="1"][data-k="0"][data-v="${wrong}"]`);
      const bad = await page.$eval('.sheet-row', (e) => e.classList.contains('bad'));
      await page.click(`.bubble[data-q="1"][data-k="0"][data-v="${tq.parts[0].answer}"]`);
      const ok = await page.$eval('.sheet-row', (e) => e.classList.contains('ok'));
      const codeShown = /```|class="cs|<pre/.test(await page.innerHTML('#qpane'));
      check(`Bagrut: a trace question (${tid}) shows its code and an answer sheet, no editor, and marks a wrong and a right answer`, edHidden && bad && ok && codeShown, `editor hidden ${edHidden}, wrong marked ${bad}, right marked ${ok}, code ${codeShown}`);
    }

    // Solving in Visual Studio: Program.cs is uploaded below the results and graded exactly like Submit
    const uploadB = async (id, name, buffer) => {
      await page.goto(BASE + '#' + id); await page.waitForSelector('#ide #file-in', { state: 'attached' });
      const before = await page.$$eval('#history [data-view]', (x) => x.length);
      await page.$eval('#drop-msg', (m) => m.classList.remove('bad'));   // a refusal before this one
      const edGet = () => page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue()), edBefore = await edGet();
      await page.setInputFiles('#ide #file-in', { name, mimeType: 'text/plain', buffer });
      await page.waitForFunction((n) => document.querySelectorAll('#history [data-view]').length > n && !/Grading your code/.test(document.querySelector('#results').textContent) ||
        document.querySelector('#drop-msg.bad'), before, { timeout: 120000 });
      const t = (await page.textContent('#results')).replace(/\s+/g, ' '), msg = await page.textContent('#drop-msg');
      const m = /Question 1 total ?([\d.]+) \/ 100/.exec(t);
      return { score: m ? +m[1] : NaN, text: t, msg, refused: !!(await page.$('#drop-msg.bad')), edBefore, ed: await edGet() };
    };
    await page.goto(BASE + '#b001'); await page.waitForSelector('#ide');
    check('Bagrut: a question offers the skeleton as Program.cs and an upload for it', !!(await page.$('#ide #dl-one')) && /Upload Program\.cs/.test(await page.textContent('#ide')));
    r = await uploadB('b001', 'Program.cs', Buffer.from(sol));
    check('Bagrut: an uploaded Program.cs written in the skeleton scores like Submit (100)', r.score === 100 && !r.refused, r.score + ' ' + r.msg);
    const meth = sol.slice(sol.indexOf('{', sol.indexOf('public class Program')) + 1, sol.indexOf('// ---- Given')).replace(/public static /g, 'static ').replace(/\s+$/, '');
    const vsFile = (comment) => 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\nusing Unit4.CollectionsLib;\n\nnamespace ConsoleApp1\n{\n    internal class Program\n    {\n        // ' + comment + '\n' +
      '        static void Main(string[] args)\n        {\n            Console.WriteLine(CountAbove(new Node<int>(4, new Node<int>(7)), 5));\n            Console.ReadLine();\n        }\n' + meth.replace(/^/gm, '    ') + '\n    }\n}\n';
    r = await uploadB('b001', 'Program.cs', Buffer.from(vsFile('my own project')));
    check('Bagrut: a Program.cs from a Visual Studio project (its own namespace, Main, usings) scores 100, and says how it was read', r.score === 100 && /your own Visual Studio project/.test(r.text), r.score + ' ' + r.msg);
    check('Bagrut: the Visual Studio Program.cs is in the editor as graded: its method in the skeleton, above the given code', /CountAbove/.test(r.ed) && /\/\/ ---- Given/.test(r.ed) && !/namespace ConsoleApp1/.test(r.ed), r.ed.slice(0, 160));
    const he1255 = Buffer.concat([Buffer.from(vsFile('X').split('X')[0]), Buffer.from([0xE1, 0xE3, 0xE9, 0xF7, 0xE4]), Buffer.from(vsFile('X').split('X').slice(1).join('X'))]);
    r = await uploadB('b001', 'Program.cs', he1255);
    check('Bagrut: a Program.cs saved in the Hebrew Windows code page (older Visual Studio) is read and graded', r.score === 100, r.score + ' ' + r.msg);
    r = await uploadB('b001', 'Program.txt', Buffer.from(sol));
    check('Bagrut: an upload that is not a .cs file is refused, and the editor keeps its code', r.refused && /not a \.cs file/.test(r.msg) && r.ed === r.edBefore, r.msg);
    r = await uploadB('b001', 'Program.cs', Buffer.from(vsFile('x').replace(/CountAbove/g, 'Total')));
    check('Bagrut: a Program.cs without the question’s method is refused with the reason', r.refused && /no class with CountAbove/.test(r.msg), r.msg);
  }

  // --- saved work for an earlier version of an exam (Tony, 9 Dec 2026: an old b017 session crashed the page after the
  // Bagrut questions were renumbered): it is set aside, never applied to the questions as they are now, on any exam
  {
    // leave any open exam first: the workspace saves its editor on the way out and would overwrite the seeded draft
    const seed = async (st) => { await page.goto(BASE + '#history'); await page.waitForTimeout(300); return page.evaluate((st) => { Object.keys(localStorage).filter((k) => k.indexOf('aloo.') === 0).forEach((k) => localStorage.removeItem(k)); for (const k in st) localStorage.setItem('aloo.' + k, JSON.stringify(st[k])); }, st); };
    const visit = async (hash) => {
      const before = pageErrors.length;
      await page.goto(BASE + '#' + hash); await page.reload(); await page.waitForTimeout(1200);
      await page.waitForFunction(() => !/Opening the exam|Loading results/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      const text = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
      return { text, broke: /Could not (open|load)|Cannot read properties/.test(text) || pageErrors.length > before, hash: await page.evaluate(() => location.hash) };
    };
    const sess = (id, cur, subs, extra) => Object.assign({ exam: id, startedAt: Date.now() - 60000, allowance: null, deadline: null, block: false, realistic: false, practice: true, cur, subs }, extra || {});
    const att = (id, q, total) => ({ id: 1765300000000 + total, exam: id, startedAt: Date.now() - 600000, finishedAt: Date.now() - 300000, practice: true, total, q });
    const edText = async () => { await page.waitForSelector('.CodeMirror', { timeout: 30000 }).catch(() => {}); return page.evaluate(() => { const c = document.querySelector('.CodeMirror'); return c ? c.CodeMirror.getValue() : null; }); };
    const one = index.exams.find((e) => e.id === 'b001'), choiceB = index.exams.find((e) => e.id[0] === 'b' && e.questions.length === 1 && e.questions[0].kind === 'choice');
    if (one && choiceB) {
      // the reported case: a session saved on question 2 of a two-question exam that now has one (multiple choice) question
      await seed({ ['session.' + choiceB.id]: sess(choiceB.id, 2, { 1: [{ t: 1, code: 'public static bool IsMagic(Queue<int> q, int m)' }], 2: [], 3: [] }), ['draft.' + choiceB.id + '.q2']: 'old' });
      let r = await visit(choiceB.id + '-live');
      const fresh = await page.evaluate((id) => JSON.parse(localStorage.getItem('aloo.session.' + id) || 'null'), choiceB.id);
      check(`saved work: an old session of ${choiceB.id} on a question it no longer has opens the exam as it is now, set aside`, !r.broke && !!(await page.$('.bubble')) && fresh && fresh.cur === 1 && !fresh.subs[1].length, r.text.slice(0, 160));
      // code written for another question (another method) is not loaded into this one; the question's own draft is
      await seed({ 'session.b001': sess('b001', 1, { 1: [], 2: [], 3: [] }), 'draft.b001.q1': 'public static int CountPeaks(Node<int> lst) { return 7; }' });
      r = await visit('b001-live'); let ed = await edText();
      check('saved work: a draft for another question is set aside (the skeleton opens)', !r.broke && ed !== null && !/CountPeaks/.test(ed) && /CountAbove/.test(ed), String(ed).slice(0, 120));
      await seed({ 'session.b001': sess('b001', 1, { 1: [], 2: [], 3: [] }), 'draft.b001.q1': 'using System; // my draft\npublic static int CountAbove(Node<int> lst, int x) { return 5; }' });
      r = await visit('b001-live'); ed = await edText();
      check('saved work: the question’s own draft is kept', !r.broke && /my draft/.test(String(ed)), String(ed).slice(0, 120));
      // a finished attempt at the earlier version: its own page, not counted as solving the new question
      const old = att(choiceB.id, [{ n: 1, points: 40, score: 40, code: 'IsMagic' }, { n: 2, points: 60, score: 60, code: 'EveryNth' }], 100);
      await seed({ attempts: [old, att('b001', [{ n: 1, points: 100, score: 100, passed: 200, total: 200, compileOk: true, submitted: true, code: 'CountAbove', fails: [] }], 99)] });
      r = await visit(choiceB.id + '-r' + old.id);
      check('saved work: a result for an earlier version opens its own page with the total, not the new questions', !r.broke && /A result for an earlier version/.test(r.text) && /100/.test(r.text), r.text.slice(0, 160));
      r = await visit('b001-r' + (1765300000000 + 99));
      check('saved work: a result for the exam as it is now opens as usual', !r.broke && /Question|Q1/.test(r.text) && !/earlier version/.test(r.text), r.text.slice(0, 120));
      r = await visit('history');
      check('saved work: History lists both attempts', !r.broke && (await page.$$eval('table tbody tr', (x) => x.length)) === 2);
      r = await visit('bagrut'); await page.waitForSelector('.code-table tbody tr');
      // b001's result (99) marks it attempted; the earlier version's 100 must mark nothing (a tick is a full score)
      const marked = await page.$$eval('.code-table tbody tr', (rows) => rows.filter((x) => x.querySelector('.tick, .half')).map((x) => x.children[1].textContent.trim()));
      check('saved work: an earlier version’s result does not mark the new question solved', marked.join(',') === '001', marked.join(','));
    }
    // every exam (quick: every Bagrut question and one of each other track): a session for a question it does not have,
    // a session stamped for another version, and a result for another version open without an error
    const sweep = index.exams.filter((e) => !QUICK || e.id[0] === 'b' || e.id[0] === 'r' || ['e01', 'f01', 'i01', lastOf('h'), lastOf('p'), lastOf('q'), lastOf('y'), lastOf('z')].includes(e.id));
    const broken = [];
    for (const e of sweep) {
      const n = e.questions.length;
      for (const [label, st, hash] of [
        ['past the last question', { ['session.' + e.id]: sess(e.id, n + 1, { 1: [{ t: 1, code: 'x' }], 2: [{ t: 2, code: 'y' }], 3: [{ t: 3, code: 'z' }] }, { answers: { 1: [3, 3, 3], 2: [1], 3: [0] } }) }, e.id + '-live'],
        ['another version', { ['session.' + e.id]: sess(e.id, 1, { 1: [], 2: [], 3: [] }, { sig: 'another' }) }, e.id + '-live'],
        ['a result for another version', { attempts: [Object.assign(att(e.id, [{ n: 1, points: 50, score: 50, kind: 'choice', answers: [0] }, { n: 2, points: 50, score: 50, code: 'w' }], 1), { sig: 'another' })] }, e.id + '-r' + (1765300000000 + 1)],
      ]) {
        await seed(st);
        const r = await visit(hash);
        if (r.broke) broken.push(e.id + ' (' + label + ')');
      }
    }
    check(`saved work: ${sweep.length} exams open with stale saved work (a missing question, another version, an old result)`, !broken.length, broken.slice(0, 8).join(', '));
    await seed({});
  }

  // --- grading rules: printIDontKnow = 20%, compile error = 0, wrong solutions fail tests, bad uploads are refused
  {
    const ex = await (await fetch(BASE + 'exams/e01.json')).json();
    await startExam(page, BASE, 'e01', false);
    await page.click('.qtab[data-q="1"]'); await upload(page, 1, ex.questions[0].skeleton.replace('// printIDontKnow();', 'printIDontKnow();'));
    await page.click('.qtab[data-q="2"]'); await page.setInputFiles('#file-in', { name: 'mt_q2.c', mimeType: 'text/plain', buffer: Buffer.from(ex.questions[1].solution_full.replace(/return count;/, 'return count')) });
    await page.waitForFunction(() => /Compilation/.test(document.querySelector('#results').textContent) && /failed/.test(document.querySelector('#results').textContent), null, { timeout: 60000 });
    check('compile error is shown with the compiler message and its line', /mt_q2\.c\(\d+\)/.test(await page.textContent('#results')));
    await page.click('.qtab[data-q="3"]'); await upload(page, 3, ex.questions[2].solution_full);
    await page.click('#finish'); await page.click('#fin-yes');
    await page.waitForSelector('#score-num', { timeout: 120000 }); await page.waitForTimeout(1600);
    const expected = String(Math.round((ex.questions[0].points * 0.2 + ex.questions[2].points) * 10) / 10);
    const score = (await page.textContent('#score-num')).trim();
    check('I_dont_know gives 20%, compile error gives 0', score === expected, `got ${score}, expected ${expected}`);

    // a deliberately wrong solution (from content/) uploads fine and fails hidden tests; bad files are refused with a reason
    const wdir = path.join(__dirname, '..', 'content', 'e01', 'q1');
    const wrong = fs.readdirSync(wdir).filter((f) => /^wrong_.*\.c$/.test(f))[0];
    await startExam(page, BASE, 'e01', true); await page.click('.qtab[data-q="1"]');
    await upload(page, 1, fs.readFileSync(path.join(wdir, wrong), 'utf8'), 'my_solution_final.c');
    const rtxt = (await page.textContent('#results')).replace(/\s+/g, ' ');
    check(`a wrong solution (${wrong}) is graded and fails hidden tests; a differently named file is accepted with a note`, /Hidden tests/.test(rtxt) && !/ 200 \/ 200 passed/.test(rtxt) && /called mt_q1\.c/.test(await page.textContent('#drop-msg')), rtxt.match(/Hidden tests[^A-Z]*/) && rtxt.match(/Hidden tests[^A-Z]*/)[0]);
    const refuse = async (name, buf, re) => { await page.setInputFiles('#file-in', { name, mimeType: 'application/octet-stream', buffer: buf }); await page.waitForTimeout(400); return re.test(await page.textContent('#drop-msg')); };
    check('a non-.c file is refused with a clear message', await refuse('notes.txt', Buffer.from('hello'), /not a \.c file/));
    check('an oversize file is refused with a clear message', await refuse('mt_q1.c', Buffer.alloc(300 * 1024, 65), /limit for a C source file/));
    check('a binary file named .c is refused', await refuse('mt_q1.c', Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0, 1, 2, 0]), /binary file/));
    const subs = await page.evaluate(() => JSON.parse(localStorage.getItem('aloo.session.e01')).subs[1].length);
    check('refused files are not recorded as submissions', subs === 1, String(subs));
    // starter files: the zip has the three skeletons and the PDFs; submission history can download a submission
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl-zip')]);
    const zip = fs.readFileSync(await dl.path()).toString('latin1');
    check('starter zip has mt_q1..3.c and the exam PDFs', /aloo_e01\/mt_q1\.c/.test(zip) && /aloo_e01\/mt_q3\.c/.test(zip) && /exam_he\.pdf/.test(zip) && /%PDF/.test(zip), dl.suggestedFilename());
    const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#history [data-get]')]);
    check('a submission can be downloaded again', /\.c$/.test(dl2.suggestedFilename()) && fs.readFileSync(await dl2.path(), 'utf8').includes('midterm_quiz_q1'), dl2.suggestedFilename());
  }

  // --- runtime: infinite loop, stack overflow, output
  {
    await page.goto(BASE + '#playground'); await page.waitForSelector('.CodeMirror');
    await cm('#include <stdio.h>\nint main(){ volatile int x=0; while(1){x++;} return 0; }\n');
    await page.click('#pg-run');
    await page.waitForFunction(() => /stopped|error/.test(document.querySelector('#pg-out').textContent), null, { timeout: 30000 });
    check('infinite loop is stopped', /stopped/.test(await page.textContent('#pg-out')));
    await cm('#include <stdio.h>\nint f(int n){ return f(n+1)+1; }\nint main(){ int a,b; scanf("%d %d",&a,&b); printf("%d\\n", a+b); printf("%d", f(0)); return 0; }\n');
    await page.fill('#pg-in', '40 2');
    await page.click('#pg-run');
    await page.waitForFunction(() => /exit code|error|stopped/.test(document.querySelector('#pg-out').textContent), null, { timeout: 30000 });
    const out = await page.textContent('#pg-out');
    check('worker recovers after a kill; stack overflow reported; output kept', /42/.test(out) && /stack overflow/.test(out), out.replace(/\s+/g, ' ').slice(0, 120));
  }

  // --- the debugger (src/cdbg.js): a breakpoint, CLion's keys, the stack, an array, the heap, a leak, the trace table and
  // the call tree, on the Compiler page; then on an exam question, with the question's examples as input
  {
    await page.goto(BASE + '#playground'); await page.waitForSelector('.CodeMirror');
    await cm('#include <stdio.h>\n#include <stdlib.h>\nint fact(int n) {\n    if (n <= 1) return 1;\n    return n * fact(n - 1);\n}\nint main() {\n    int n;\n    scanf("%d", &n);\n    int arr[4] = {0};\n    for (int i = 0; i < 4; i++) {\n        arr[i] = i * n;\n    }\n    int *p = malloc(sizeof(int));\n    *p = fact(n);\n    printf("%d", *p);\n    return 0;\n}\n');
    await page.fill('#pg-in', '3');
    await page.click('#pg-editor .CodeMirror-linenumber >> text="15"');
    check('debugger: a click on a line number sets a breakpoint', await page.$$eval('#pg-editor .cm-bp-dot', (x) => x.length) === 1);
    await page.click('#pg-debug');
    await page.waitForSelector('#pg-dbg .dbg-ctl', { timeout: 60000 });
    const now = () => page.textContent('#pg-dbg .dbg-now');
    const vars = async () => (await page.textContent('#pg-dbg .dbg-pane')).replace(/\s+/g, ' ');
    check('debugger: stops at the breakpoint, line highlighted', /line 15/.test(await now()) && await page.$eval('#pg-editor .cm-dbg-line-g .CodeMirror-linenumber', (e) => e.textContent.trim()) === '15', await now());
    const v0 = await vars();
    check('debugger: array cells, a pointer into the heap', /arr\s*0\s*0\s*1\s*3\s*2\s*6\s*3\s*9/.test(v0) && /p\s*→ #1/.test(v0) && /Heap/.test(v0), v0.slice(0, 300));
    check('debugger: editor is read-only while debugging', await page.evaluate(() => document.querySelector('#pg-editor .CodeMirror').CodeMirror.getOption('readOnly')) === true);
    await page.keyboard.press('F7');
    check('debugger: F7 steps into fact(3)', /fact\(3\)/.test(await page.textContent('#pg-dbg .dv-frame.top .dv-fh')) && await page.$$eval('#pg-dbg .dv-frame:not(.glob)', (x) => x.length) === 2, await now());
    await page.keyboard.press('Shift+F8');
    check('debugger: Shift+F8 steps out to the caller\'s next line and shows what the call returned', /line 16/.test(await now()) && /fact\(3\)\s*returned 6/.test(await now()), await now());
    await page.keyboard.press('Shift+F7');
    check('debugger: Shift+F7 steps back', !/line 16/.test(await now()), await now());
    await page.keyboard.press('F9');
    check('debugger: F9 runs to the end; the leak is reported', /main returned 0/.test(await now()) && /Memory leak: 1 block/.test(await now()) && /6/.test(await page.textContent('#pg-dbg .dbg-io')), await now());
    await page.click('#pg-dbg [data-tab="calls"]');
    const tree = (await page.textContent('#pg-dbg .dv-tree')).replace(/\s+/g, ' ');
    check('debugger: call tree with arguments and returns', /fact\(3\)\s*→ 6/.test(tree) && /fact\(1\)\s*→ 1/.test(tree), tree.slice(0, 200));
    await page.click('#pg-dbg [data-tab="table"]');
    check('debugger: trace table rows', await page.$$eval('#pg-dbg .dbg-tbl tbody tr', (x) => x.length) >= 10);
    await page.keyboard.press('Control+F2');
    check('debugger: Ctrl+F2 stops, the editor is editable again', await page.isHidden('#pg-dbg') && await page.evaluate(() => document.querySelector('#pg-editor .CodeMirror').CodeMirror.getOption('readOnly')) === false);
    await page.click('#pg-editor .CodeMirror-linenumber >> text="15"');
    await cm('#include <stdio.h>\nint main() {\n    int x = ;\n    return 0;\n}\n');
    await page.click('#pg-debug');
    await page.waitForSelector('#pg-dbg .cerr', { timeout: 60000 });
    check('debugger: a compile error is shown, not stepped', /does not compile/.test(await page.textContent('#pg-dbg')));
    await page.click('#dbg-stop');
    await page.evaluate(() => localStorage.clear());
    await startExam(page, BASE, 'e01', true);
    await page.waitForSelector('.CodeMirror');
    check('debugger: Debug sits beside Upload file and Submit on a C question', await page.isVisible('#debug-ed'));
    await page.click('#debug-ed');
    await page.waitForSelector('#dbgpane .dbg-ctl', { timeout: 60000 });
    const ex1 = await (await fetch(BASE + 'exams/e01.json')).json();
    check('debugger: the question\'s examples are the inputs', await page.$$eval('#dbg-in [data-in]', (x) => x.length) === ex1.questions[0].examples.length + 1 && await page.inputValue('#dbg-stdin') === ex1.questions[0].examples[0].input);
    await page.click('#dbg-stop');
    check('debugger: Stop brings the question back', await page.isVisible('#qpane') && await page.isHidden('#dbgpane'));
    await page.goto(BASE + '#home'); await page.evaluate(() => localStorage.clear());
  }

  // --- downloads: exam folder zip
  if (!process.env.BASE_URL || !/claude\.ai/.test(BASE)) {
    await page.goto(BASE + '#e07'); await page.waitForSelector('#dl-folder:not([hidden])', { timeout: 10000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl-folder')]);
    const buf = fs.readFileSync(await dl.path());
    const names = buf.toString('latin1');
    check('exam folder downloads as a valid zip', buf.slice(0, 2).toString() === 'PK' && /aloo_e07\/mt_q1\.c/.test(names) && /aloo_e07\/tests\/q3_example1_in\.txt/.test(names), dl.suggestedFilename());
    // like exam day: student_tests.json + run_tests.py; with the model answers dropped in, every student test passes
    const { execFileSync } = require('child_process');
    for (const id of ['e07', 'e39', 'f01', 'i01'].filter((x) => index.exams.some((e) => e.id === x))) {
      await page.goto(BASE + '#' + id); await page.waitForSelector('#dl-folder:not([hidden])', { timeout: 10000 });
      const [dz] = await Promise.all([page.waitForEvent('download'), page.click('#dl-folder')]);
      const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'aloo-st-'));
      let out = '', ok = false;
      try {
        execFileSync('unzip', ['-q', await dz.path(), '-d', tmp]);
        const dir = path.join(tmp, 'aloo_' + id);
        const st = JSON.parse(fs.readFileSync(path.join(dir, 'student_tests.json'), 'utf8')).tests;
        const ex = await (await fetch(BASE + `exams/${id}.json`)).json();
        const stem = { e: 'mt_q', f: 'exam_q', i: 'interview_q' }[id[0]];
        for (const q of ex.questions) if (q.kind !== 'choice') fs.writeFileSync(path.join(dir, stem + q.n + '.c'), q.solution_full);
        out = execFileSync('python3', [path.join(dir, 'run_tests.py')], { encoding: 'utf8', timeout: 120000 });
        const m = /(\d+) \/ (\d+) student tests passed/.exec(out);
        ok = !!m && m[1] === m[2] && +m[2] === st.length && st.length >= ex.questions.filter((q) => q.kind !== 'choice').length * 3 && st.every((t) => /^q\d_test\d+$/.test(t.name) && 'input' in t && 'output' in t);
      } catch (e) { out = String(e.stdout || e.message); }
      fs.rmSync(tmp, { recursive: true, force: true });
      check(`${id}: the starter folder has student_tests.json and run_tests.py, and the model answers pass every student test`, ok, (out.trim().split('\n').pop() || '').slice(0, 100));
    }
  }

  // --- phone width: no sideways scroll
  {
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    const mp = await m.newPage();
    mp.on('pageerror', (e) => pageErrors.push('mobile: ' + e.message));
    for (const h of ['#home', '#e03', '#playground', '#how', '#privacy']) {
      await mp.goto(BASE + h, { waitUntil: 'networkidle' }); await mp.waitForTimeout(400);
      const ow = await mp.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(`phone width ${h}: no horizontal scroll`, ow <= 0, ow + 'px');
    }
    await m.close();
  }

  // --- public-site extras: meta tags, social image, 404 page, robots.txt, compiler shipped as a binary next to the page
  {
    const html = await (await fetch(BASE)).text();
    check('head has title, description, canonical, Open Graph and Twitter card', /<title>aloo[^<]*<\/title>/.test(html) && /name="description"/.test(html) && /rel="canonical"/.test(html) && /property="og:image"/.test(html) && /name="twitter:card"/.test(html));
    const png = Buffer.from(await (await fetch(BASE + 'social.png')).arrayBuffer());
    check('social image is a 1200x630 PNG', png.slice(1, 4).toString() === 'PNG' && png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630);
    const robots = await fetch(BASE + 'robots.txt');
    check('robots.txt is served', robots.ok && /User-agent/.test(await robots.text()));
    const nf = await (await fetch(BASE + '404.html')).text();
    check('404.html exists and links home', /Page not found/.test(nf) && /href="https:\/\/tony11-dot\.github\.io\/aloo\/"/.test(nf));
    const wasm = Buffer.from(await (await fetch(BASE + 'cc.wasm')).arrayBuffer());
    check('cc.wasm is served as a binary WebAssembly module', wasm.slice(0, 4).toString('latin1') === '\0asm');
  }

  // --- delivery: every exam (statements, skeletons, examples, hidden tests, solutions) is one JSON file on the site's own origin
  {
    let bad = [];
    for (const e of index.exams) {
      const r = await fetch(BASE + `exams/${e.id}.json`);
      const x = r.ok ? await r.json() : null;
      const want = { e: 3, f: 4, i: 2, p: 1 }[e.id[0]];
      // a Bagrut question (practice or paper): 1-3 parts; a homework set 1-4 questions; a course quiz 1-12; physics 4-20
      const range = { b: [1, 3], r: [1, 3], h: [1, 4], q: [1, 12] }[e.id[0]] || [4, 20];
      const countOk = x && (want ? x.questions.length === want : x.questions.length >= range[0] && x.questions.length <= range[1]);
      // a homework set before its deadline serves no model solution (the build holds it until solutions_after)
      const held = (q) => e.id[0] === 'h' && x.solutions_after && q.solution === '' && !('solution_full' in q);
      if (!countOk || !x.questions.every((q) => q.statement_he && q.statement_en && q.source &&
        (q.kind === 'choice' ? q.parts.length && q.parts.every((pt) => pt.options === 'bigO' || pt.options.length >= 2) : q.skeleton && (q.solution || held(q)) && q.examples.length && q.tests.length >= 150))) bad.push(e.id);
    }
    check('all exams are served by the site itself, complete (statements, skeletons, examples, sources, 150+ hidden tests)', bad.length === 0 && index.exams.length === EXAM_COUNT, bad.join(',') || index.exams.length + ' of ' + EXAM_COUNT + ' exams');
    const c = await browser.newContext(); const xp = await c.newPage();
    const hosts = new Set();
    xp.on('request', (r) => { const u = new URL(r.url()); if (/exams\/|toolchain|cc\.wasm/.test(u.pathname)) hosts.add(u.origin); });
    await xp.goto(BASE + '#e07'); await xp.waitForSelector('#start'); await xp.click('#start'); await xp.waitForSelector('#upload');
    await xp.waitForFunction(() => document.querySelector('#cc-chip').dataset.state === 'ready', null, { timeout: 40000 });
    check('exam and compiler files come from the site origin only', hosts.size === 1 && [...hosts][0] === new URL(BASE).origin, [...hosts].join(' '));
    await c.close();
    // a missing or blocked exam file shows a clear error, never an empty exam
    for (const how of ['404', 'abort', 'broken']) {
      const c2 = await browser.newContext(); const bp = await c2.newPage();
      await bp.route('**/exams/e03.json', (r) => how === '404' ? r.fulfill({ status: 404, body: 'nf' }) : how === 'abort' ? r.abort() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"e03","questions":[]}' }));
      await bp.goto(BASE + '#e03'); await bp.waitForFunction(() => /Could not load midterm 03/.test(document.body.textContent), null, { timeout: 15000 }).catch(() => {});
      const txt = await bp.evaluate(() => document.querySelector('#view').textContent);
      check(`exam file ${how === '404' ? 'missing (404)' : how === 'abort' ? 'blocked (network error)' : 'incomplete'}: a clear error is shown and no exam opens`, /Could not load midterm 03/.test(txt) && !(await bp.$('#start')), txt.slice(0, 90));
      await c2.close();
    }
  }

  // --- the question (statement, examples table, notes) is always on screen next to / above the submission panel, at every width
  {
    const ex = await (await fetch(BASE + 'exams/e01.json')).json();
    for (const w of [1440, 1024, 390]) {
      const c = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
      const wp = await c.newPage();
      wp.on('pageerror', (e) => pageErrors.push(w + ': ' + e.message));
      await startExam(wp, BASE, 'e01', false);
      const seen = await wp.evaluate(() => {
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 40 && r.height > 8 && st.visibility !== 'hidden' && st.display !== 'none'; };
        return {
          head: vis(document.querySelector('.paper .q-head')), stmt: vis(document.querySelector('.paper .stmt')), table: vis(document.querySelector('.ex-table')),
          rows: document.querySelectorAll('.ex-table tbody tr').length, notes: vis(document.querySelector('.paper .notes')), upload: vis(document.querySelector('#upload')),
          sig: /midterm_quiz_q1/.test(document.querySelector('.paper').textContent), editor: vis(document.querySelector('.CodeMirror')), pdf: !!document.querySelector('#pdf-link'),
        };
      });
      check(`exam screen ${w}px: question, signature, examples table and notes are visible with the editor and the upload panel`, seen.head && seen.stmt && seen.table && seen.notes && seen.upload && seen.sig && seen.editor && seen.rows === ex.questions[0].examples.length, JSON.stringify(seen));
      if (w === 390) {
        await upload(wp, 1, ex.questions[0].solution_full);
        const rows = await wp.$$eval('#results .test', (t) => t.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
        check('a submission shows the per-test results view (compilation, each example, hidden tests, rules, code, total)', rows.length >= 6 && /Compilation.*passed/.test(rows[0]) && /Example 1.*passed/.test(rows[1]) && /Submitted code/.test(rows[rows.length - 1]) && (await wp.$('#results .ag-total')) !== null, rows.length + ' rows');
        check('submission history lists the submission with Results and Download', (await wp.$$('#history [data-view]')).length === 1 && (await wp.$$('#history [data-get]')).length === 1);
        const href = await wp.getAttribute('#pdf-link', 'href');
        const pdf = Buffer.from(await (await fetch(BASE + href)).arrayBuffer());
        check('the PDF button links to the exam PDF in the current language', /exams\/pdf\/e01-(he|en)\.pdf$/.test(href) && pdf.slice(0, 4).toString() === '%PDF', href);
      }
      await c.close();
    }
    let missing = [];
    for (const e of index.exams) for (const l of ['he', 'en']) { const r = await fetch(BASE + `exams/pdf/${e.id}-${l}.pdf`); const b = r.ok ? Buffer.from(await r.arrayBuffer()) : null; if (!b || b.slice(0, 4).toString() !== '%PDF' || b.length < 20000) missing.push(`${e.id}-${l}`); }
    check('every exam has its he and en PDF', missing.length === 0, missing.join(',') || (index.exams.length * 2) + ' files');
  }

  // --- the exam editor: the chosen question's own skeleton, a draft per question, reset, download as mt_qN.c, upload still works
  {
    const lastMid = index.exams.filter((e) => e.id[0] === 'e').pop().id;
    const edIds = QUICK ? ['e01', 'e07', lastMid] : ['e01', 'e07', 'e13', lastMid];
    const norm = (t) => String(t).replace(/\r/g, '');
    for (const w of [1440, 1024, 390]) {
      const c = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, acceptDownloads: true });
      const wp = await c.newPage();
      wp.on('pageerror', (e) => pageErrors.push('editor ' + w + ': ' + e.message));
      const code = () => wp.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue());
      const typeIn = (t) => wp.evaluate((x) => document.querySelector('.CodeMirror').CodeMirror.setValue(x), t);
      let stem = 'mt_q';   // the file name per track: mt_qN.c, exam_qN.c, interview_qN.c
      const pick = async (n) => { await wp.click(`.qtab[data-q="${n}"]`); await wp.waitForFunction((x) => document.querySelector('#fname').textContent === x, stem + n + '.c'); };
      const fresh0 = async (id) => { stem = { e: 'mt_q', f: 'exam_q', i: 'interview_q' }[id[0]]; await wp.goto(BASE + '#home'); await wp.evaluate(() => localStorage.clear()); await startExam(wp, BASE, id, false); await wp.waitForSelector('.CodeMirror'); };
      let okSkel = true, okSwap = true, detail = '';
      for (const id of edIds) {
        const ex = await (await fetch(BASE + `exams/${id}.json`)).json();
        await fresh0(id);
        const seenCodes = [];
        for (const qq of [...ex.questions, ex.questions[0]]) {
          await pick(qq.n);
          const got = await code();
          if (norm(got) !== norm(qq.skeleton)) { okSkel = false; detail += ` ${id}/Q${qq.n}`; }
          seenCodes.push(got);
        }
        if (new Set(seenCodes.slice(0, ex.questions.length)).size !== ex.questions.length) okSwap = false;
      }
      check(`editor ${w}px: ${edIds.join(', ')}: choosing each question shows that question's own skeleton (from public/exams/eXX.json), and switching swaps the code`, okSkel && okSwap, detail);

      // drafts: per question, kept across a question switch and a reload; an empty draft never hides the skeleton
      const ex = await (await fetch(BASE + 'exams/e01.json')).json();
      await fresh0('e01');
      const fresh = norm(await code());
      await pick(1); await typeIn('// my draft Q1\n' + ex.questions[0].skeleton);
      await pick(2); const q2 = norm(await code()); await typeIn('// my draft Q2');
      await pick(1); const back = await code();
      await wp.reload(); await wp.waitForSelector('.CodeMirror');
      await pick(1); const r1 = await code(); await pick(2); const r2 = await code(); await pick(3); const r3 = norm(await code());
      check(`editor ${w}px: a fresh exam shows the skeleton; each question keeps its own typed draft across a switch and a reload; untouched questions keep their skeleton`,
        fresh === norm(ex.questions[0].skeleton) && q2 === norm(ex.questions[1].skeleton) && back.startsWith('// my draft Q1') && r1.startsWith('// my draft Q1') && r2 === '// my draft Q2' && r3 === norm(ex.questions[2].skeleton), `${r1.slice(0, 16)} | ${r2.slice(0, 16)}`);
      await wp.evaluate(() => localStorage.setItem('aloo.draft.e01.q3', JSON.stringify('  \n')));
      await wp.reload(); await wp.waitForSelector('.CodeMirror'); await pick(3);
      check(`editor ${w}px: an empty stored draft does not hide the skeleton`, norm(await code()) === norm(ex.questions[2].skeleton));

      // download as mt_qN.c, then upload that file
      await pick(2); await typeIn(ex.questions[1].solution_full);
      const [dl] = await Promise.all([wp.waitForEvent('download'), wp.click('#dl-code')]);
      const saved = fs.readFileSync(await dl.path(), 'utf8');
      check(`editor ${w}px: "Download as mt_q2.c" saves the editor's content as mt_q2.c`, dl.suggestedFilename() === 'mt_q2.c' && norm(saved) === norm(ex.questions[1].solution_full), dl.suggestedFilename());
      await upload(wp, 2, saved);
      check(`editor ${w}px: the downloaded file uploads and is graded`, /Results · Q2/.test(await wp.textContent('#results')) && (await wp.$$('#history [data-view]')).length === 1);
      // Tony, 14 Dec 2026 ("forget the gradescope feel"): exams have the editor's Submit too; it grades the editor's code
      // exactly like an upload (compilation, then the examples), as a second submission of the same question
      await wp.click('#submit-ed');
      await wp.waitForFunction(() => document.querySelectorAll('#history [data-view]').length === 2 && !/Grading your code/.test(document.querySelector('#results').textContent), null, { timeout: 60000 });
      const edRes = (await wp.textContent('#results')).replace(/\s+/g, ' ');
      check(`editor ${w}px: Submit grades the editor's code like an upload (compiled, examples passed)`, /Results · Q2/.test(edRes) && /Compilation.*passed/.test(edRes) && /Example 1.*passed/.test(edRes), edRes.slice(0, 160));

      // reset to skeleton with a confirm
      await wp.click('#reset'); await wp.click('#reset-no');
      const kept = norm(await code());
      await wp.click('#reset'); await wp.click('#reset-yes');
      check(`editor ${w}px: "Reset to skeleton" asks first, Cancel keeps the code, Reset restores the skeleton`, kept === norm(ex.questions[1].solution_full) && norm(await code()) === norm(ex.questions[1].skeleton));
      await c.close();
    }
  }

  // --- no third-party font or analytics requests: only the site itself and cdnjs (CodeMirror)
  {
    const c = await browser.newContext(); const fp = await c.newPage(); const hosts = new Set();
    fp.on('request', (r) => hosts.add(new URL(r.url()).host));
    await fp.goto(BASE + '#home', { waitUntil: 'networkidle' }); await fp.goto(BASE + '#e01'); await fp.waitForSelector('#start'); await fp.click('#start'); await fp.waitForSelector('#upload');
    // the type system since the redesign (14 Dec 2026): IBM Plex Sans in 400 and 700, IBM Plex Mono for code
    const fontsOk = await fp.evaluate(() => document.fonts.check('16px "IBM Plex Sans"') && document.fonts.check('700 20px "IBM Plex Sans"') && document.fonts.check('13px "IBM Plex Mono"'));
    // cdnjs: CodeMirror. The sign-in SDK (cdnjs, apis.google.com, Firebase) loads only when someone opens the sign-in
    // dialog or was signed in before, so a visitor who never signs in reaches nothing else.
    const allowed = new Set([new URL(BASE).host, 'cdnjs.cloudflare.com', ''])
    const odd = [...hosts].filter((h) => !allowed.has(h));
    check('requests go only to the site (no Google Fonts, no analytics); self-hosted fonts load', odd.length === 0 && fontsOk, odd.join(' ') || 'hosts: ' + [...hosts].join(' '));
    await c.close();
  }

  // --- a signed-in account's picture stays a circle wherever it is drawn. The Progress banner once stretched it into
  // a 500 px wide oval (14 Dec 2026): `.acct-banner > span` grew every span in the row, the avatar's included. Signing
  // in needs Firebase, so this draws the markup the app writes (`avatarHtml`, the banner's `acct-text`) with a wide
  // picture, as a provider can send one, and measures it.
  {
    await page.goto(BASE + '#progress'); await page.waitForSelector('.progress-page');
    const html = await (await fetch(BASE)).text();
    const sizes = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 400; c.height = 120; c.getContext('2d').fillRect(0, 0, 400, 120);
      const av = (big) => '<span class="avatar' + (big ? ' big' : '') + '" aria-hidden="true"><img src="' + c.toDataURL() + '" alt=""></span>';
      const box = document.createElement('div');
      box.innerHTML = '<div class="acct-banner">' + av() + '<span class="acct-text"><b>A Name</b> · <span>Progress synced.</span></span><button class="btn sm" type="button">Account</button></div>' +
        '<button class="acct-btn signed" type="button">' + av() + '<span class="nm">A Name</span></button>' +
        '<div class="acct-me">' + av(true) + '<div><b>A Name</b><span class="muted">signed in with Google</span></div></div>';
      document.querySelector('.progress-page h1').after(box);
      const out = [...box.querySelectorAll('.avatar')].map((a) => { const r = a.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
      box.remove();
      return out;
    });
    check('a signed-in picture is a circle in the Progress banner, the top bar and the Account dialog (28, 28, 52 px)', sizes.join(' ') === '28x28 28x28 52x52' && html.includes('<span class="acct-text">'), sizes.join(' '));
  }

  // --- security (23 Dec 2026): the CSP names exact script folders, not whole hosts
  {
    const html = await (await fetch(BASE)).text();
    const scriptSrc = (html.match(/script-src([^;]*)/) || [])[1] || '';
    const sources = scriptSrc.split(/\s+/).filter((x) => /^https:/.test(x));
    check('CSP script-src lists only pinned folders (no bare cdnjs or apis.google.com host)', sources.length >= 3 && sources.every((x) => /^https:\/\/[^/]+\/.+\/$/.test(x)) && !/script-src[^;]*\*/.test(html), sources.join(' '));
    check('CSP covers the editor and sign-in script folders the page really loads', /codemirror\/5\.65\.16\//.test(scriptSrc) && /firebase\/13\.5\.0\//.test(scriptSrc) && /apis\.google\.com\/js\//.test(scriptSrc));
  }

  // --- new passwords need 8 characters; signing in with an older, shorter one is still allowed. Nothing leaves this machine:
  // every request to another host is refused, so no sign-in call can reach Firebase.
  {
    const c = await browser.newContext(); const ap = await c.newPage(); const external = [];
    await c.route('**/*', (r) => { if (new URL(r.request().url()).host === new URL(BASE).host) return r.continue(); external.push(r.request().url()); return r.abort(); });
    await ap.goto(BASE + '#home'); await ap.waitForSelector('#acct-btn');
    await ap.click('#acct-btn'); await ap.waitForSelector('#acct-form');
    const signInMin = await ap.$eval('#acct-pass', (e) => e.getAttribute('minlength'));
    await ap.fill('#acct-email', 'someone@example.com'); await ap.fill('#acct-pass', '123456');
    await ap.click('#acct-form button[type=submit]');
    await ap.waitForFunction(() => /Signing in|Could not|try again|network|sign-in/i.test(document.querySelector('#acct-msg').textContent), null, { timeout: 8000 }).catch(() => {});
    const signInMsg = await ap.$eval('#acct-msg', (e) => e.textContent);
    await ap.click('[data-m="signup"]'); await ap.waitForSelector('#acct-name');
    const signUpMin = await ap.$eval('#acct-pass', (e) => e.getAttribute('minlength'));
    await ap.fill('#acct-email', 'someone@example.com'); await ap.fill('#acct-pass', '1234567');
    await ap.evaluate(() => document.querySelector('#acct-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })));
    const upMsg = await ap.$eval('#acct-msg', (e) => e.textContent);
    check('sign-up refuses a 7-character password and asks for 8; sign-in has no minimum', signUpMin === '8' && signInMin === null && /at least 8 characters/.test(upMsg), `up min ${signUpMin}, in min ${signInMin}, msg "${upMsg}"`);
    check('a 6-character password is NOT refused on the sign-in form (older accounts still sign in)', !/at least|Enter your password/.test(signInMsg), `msg "${signInMsg}"`);
    check('that check reached no outside host with data (only blocked script loads)', external.every((u) => /cdnjs\.cloudflare\.com/.test(u)), external.slice(0, 3).join(' '));
    await c.close();
  }

  // --- figures carry width and height so the page does not jump when they load; they are drawn exactly as before (at most 360 px high)
  {
    const withFigs = []; let missing = 0, sized = 0;
    for (const f of index.exams.filter((e) => /^[yz]\d\d$/.test(e.id))) {
      const ex = await (await fetch(BASE + 'exams/' + f.id + '.json')).json();
      for (const q of ex.questions) if (q.figures && q.figures.length) { withFigs.push(f.id); if (!q.figure_sizes || q.figure_sizes.length !== q.figures.length || q.figure_sizes.some((z) => !(z && z[0] > 0 && z[1] > 0))) missing++; else sized += q.figures.length; }
    }
    check('every physics figure has a stored size (width/height)', withFigs.length > 0 && missing === 0, `${sized} figures sized, ${missing} questions without`);
    const fp = await ctx.newPage();
    await fp.goto(BASE + '#y15'); await fp.waitForSelector('#start'); await fp.click('#start'); await fp.waitForSelector('.q-figs img');
    await fp.evaluate(() => document.querySelectorAll('.q-figs img').forEach((i) => i.scrollIntoView())); await fp.waitForTimeout(500);
    const r = await fp.$$eval('.q-figs img', (imgs) => imgs.map((i) => ({ w: i.getAttribute('width'), h: i.getAttribute('height'), bw: i.getBoundingClientRect().width, bh: i.getBoundingClientRect().height, nw: i.naturalWidth, nh: i.naturalHeight, ok: i.complete })));
    const good = r.length > 0 && r.every((i) => i.w && i.h && i.bh <= 360.5 && Math.abs(i.bw / i.bh - i.nw / i.nh) < 0.02 * (i.nw / i.nh));
    check('a figure keeps its proportions and stays at most 360 px high', good, JSON.stringify(r[0]));
    await fp.close();
  }

  // --- security: CSP is present, nothing the app does violates it, and an injected inline script does not run
  {
    const html = await (await fetch(BASE)).text();
    check('page ships a Content-Security-Policy with script hashes (no unsafe-inline for scripts)', /http-equiv="Content-Security-Policy"/.test(html) && /script-src[^;]*'sha256-/.test(html) && !/script-src[^;]*'unsafe-inline'/.test(html));
    await page.goto(BASE + '#home', { waitUntil: 'networkidle' });
    check('no CSP violations during the whole run', cspViolations.length === 0, cspViolations.slice(0, 2).join(' | '));
    const ran = await page.evaluate(() => { const t = document.createElement('script'); t.textContent = 'window.__pwned = 1'; document.head.appendChild(t); return window.__pwned === 1; });
    check('an injected inline script is blocked by the CSP', !ran);
    check('no cookies are set', (await ctx.cookies()).length === 0 && (await page.evaluate(() => document.cookie)) === '');
  }

  check('no uncaught page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  await browser.close();
  if (local) local.srv.close();
  console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
