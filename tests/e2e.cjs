#!/usr/bin/env node
// End-to-end browser tests against public/ (the deployable site).
//   node tests/e2e.cjs            all checks, every exam
//   node tests/e2e.cjs --quick    all checks, exams e01 and e20 only
//   BASE_URL=https://tony11-dot.github.io/aloo/ node tests/e2e.cjs --quick   (test a live deployment)
// Needs Playwright with Chromium: npm install && npx playwright install chromium
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PUBLIC = path.join(__dirname, '..', 'public');
const QUICK = process.argv.includes('--quick');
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
  const cm = (code) => page.evaluate((c) => document.querySelector('.CodeMirror').CodeMirror.setValue(c), code);

  // --- home + compiler warm-up
  await page.goto(BASE + '#home', { waitUntil: 'networkidle' });
  await page.waitForSelector('.booklet:not(.skeleton)', { timeout: 20000 });
  await page.waitForFunction(() => document.querySelector('#cc-chip').dataset.state !== 'loading', null, { timeout: 40000 });
  const chip = await page.$eval('#cc-chip', (e) => e.dataset.state);
  const index = await (await fetch(BASE + 'exams/index.json')).json();
  const cards = await page.$$eval('.booklet:not(.skeleton)', (x) => x.length);
  check('home: compiler ready', chip === 'ready', chip);
  check('home: every exam card renders', cards === index.exams.length, `${cards}/${index.exams.length}`);

  // --- every exam: model solutions through the real UI must score 100
  const ids = index.exams.map((e) => e.id).filter((id) => !QUICK || id === 'e01' || id === index.exams[index.exams.length - 1].id);
  for (const id of ids) {
    const ex = await (await fetch(BASE + `exams/${id}.json`)).json();
    await page.goto(BASE + '#' + id); await page.waitForSelector('#start');
    await page.check('#opt-practice');
    await page.click('#start'); await page.waitForSelector('.CodeMirror');
    for (const q of ex.questions) {
      await page.click(`.qtab[data-q="${q.n}"]`);
      await cm(q.solution_full);
      await page.click('#submit');
      await page.waitForFunction((n) => { const d = document.querySelector('#dock-body'); return d && d.textContent.includes('Autograder results · Q' + n) && !d.textContent.includes('Autograder running'); }, q.n, { timeout: 90000 });
    }
    await page.click('#finish'); await page.click('#fin-yes');
    await page.waitForSelector('#score-num', { timeout: 180000 }); await page.waitForTimeout(1600);
    const score = (await page.textContent('#score-num')).trim();
    check(`exam ${id}: model solutions score 100`, score === '100', 'got ' + score);
  }

  // --- grading rules: printIDontKnow = 20%, compile error = 0
  {
    const ex = await (await fetch(BASE + 'exams/e01.json')).json();
    await page.goto(BASE + '#e01'); await page.waitForSelector('#start'); await page.click('#start'); await page.waitForSelector('.CodeMirror');
    await page.click('.qtab[data-q="1"]'); await cm(ex.questions[0].skeleton.replace('// printIDontKnow();', 'printIDontKnow();')); await page.click('#submit');
    await page.waitForFunction(() => /Autograder results · Q1/.test(document.querySelector('#dock-body').textContent) && !/running/.test(document.querySelector('#dock-body').textContent), null, { timeout: 60000 });
    await page.click('.qtab[data-q="2"]'); await cm(ex.questions[1].solution_full.replace(/return count;/, 'return count')); await page.click('#submit');
    await page.waitForFunction(() => /Compilation/.test(document.querySelector('#dock-body').textContent) && /failed/.test(document.querySelector('#dock-body').textContent), null, { timeout: 60000 });
    const linked = await page.$$eval('#dock-body a[data-line]', (a) => a.length);
    check('compile error links to its line', linked > 0);
    await page.click('.qtab[data-q="3"]'); await cm(ex.questions[2].solution_full); await page.click('#submit');
    await page.waitForFunction(() => /Autograder results · Q3/.test(document.querySelector('#dock-body').textContent) && !/running/.test(document.querySelector('#dock-body').textContent), null, { timeout: 60000 });
    await page.click('#finish'); await page.click('#fin-yes');
    await page.waitForSelector('#score-num', { timeout: 120000 }); await page.waitForTimeout(1600);
    const expected = String(Math.round((ex.questions[0].points * 0.2 + ex.questions[2].points) * 10) / 10);
    const score = (await page.textContent('#score-num')).trim();
    check('I_dont_know gives 20%, compile error gives 0', score === expected, `got ${score}, expected ${expected}`);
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

  // --- downloads: exam folder zip
  if (!process.env.BASE_URL || !/claude\.ai/.test(BASE)) {
    await page.goto(BASE + '#e07'); await page.waitForSelector('#dl-folder:not([hidden])', { timeout: 10000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl-folder')]);
    const buf = fs.readFileSync(await dl.path());
    const names = buf.toString('latin1');
    check('exam folder downloads as a valid zip', buf.slice(0, 2).toString() === 'PK' && /aloo_e07\/mt_q1\.c/.test(names) && /aloo_e07\/tests\/q3_example1_in\.txt/.test(names), dl.suggestedFilename());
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
      if (!x || x.questions.length !== 3 || !x.questions.every((q) => q.statement_he && q.statement_en && q.skeleton && q.solution && q.examples.length && q.tests.length >= 150)) bad.push(e.id);
    }
    check('all exams are served by the site itself, complete (statements, skeletons, examples, 150+ hidden tests)', bad.length === 0 && index.exams.length === 20, bad.join(',') || index.exams.length + ' exams');
    const c = await browser.newContext(); const xp = await c.newPage();
    const hosts = new Set();
    xp.on('request', (r) => { const u = new URL(r.url()); if (/exams\/|toolchain|cc\.wasm/.test(u.pathname)) hosts.add(u.origin); });
    await xp.goto(BASE + '#e07'); await xp.waitForSelector('#start'); await xp.click('#start'); await xp.waitForSelector('.CodeMirror');
    await xp.waitForFunction(() => document.querySelector('#cc-chip').dataset.state === 'ready', null, { timeout: 40000 });
    check('exam and compiler files come from the site origin only', hosts.size === 1 && [...hosts][0] === new URL(BASE).origin, [...hosts].join(' '));
    await c.close();
    // a missing or blocked exam file shows a clear error, never an empty exam
    for (const how of ['404', 'abort', 'broken']) {
      const c2 = await browser.newContext(); const bp = await c2.newPage();
      await bp.route('**/exams/e03.json', (r) => how === '404' ? r.fulfill({ status: 404, body: 'nf' }) : how === 'abort' ? r.abort() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"e03","questions":[]}' }));
      await bp.goto(BASE + '#e03'); await bp.waitForFunction(() => /Could not load exam 03/.test(document.body.textContent), null, { timeout: 15000 }).catch(() => {});
      const txt = await bp.evaluate(() => document.querySelector('#view').textContent);
      check(`exam file ${how === '404' ? 'missing (404)' : how === 'abort' ? 'blocked (network error)' : 'incomplete'}: a clear error is shown and no exam opens`, /Could not load exam 03/.test(txt) && !(await bp.$('#start')), txt.slice(0, 90));
      await c2.close();
    }
  }

  // --- the question (statement, examples table, notes) is always on screen next to / above the editor, at every width
  {
    const ex = await (await fetch(BASE + 'exams/e01.json')).json();
    for (const w of [1440, 1024, 390]) {
      const c = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 } });
      const wp = await c.newPage();
      wp.on('pageerror', (e) => pageErrors.push(w + ': ' + e.message));
      await wp.goto(BASE + '#e01'); await wp.waitForSelector('#start'); await wp.click('#start'); await wp.waitForSelector('.CodeMirror');
      const seen = await wp.evaluate(() => {
        const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 40 && r.height > 8 && st.visibility !== 'hidden' && st.display !== 'none'; };
        return {
          head: vis(document.querySelector('.paper .q-head')), stmt: vis(document.querySelector('.paper .stmt')), table: vis(document.querySelector('.ex-table')),
          rows: document.querySelectorAll('.ex-table tbody tr').length, notes: vis(document.querySelector('.paper .notes')), editor: vis(document.querySelector('.CodeMirror')),
          sig: /midterm_quiz_q1/.test(document.querySelector('.paper').textContent),
        };
      });
      const code = () => wp.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue());
      const fresh = await code();
      await wp.reload(); await wp.waitForSelector('.CodeMirror');
      const reopened = await code();
      await wp.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.setValue('// my draft'));
      await wp.reload(); await wp.waitForSelector('.CodeMirror');
      const draft = await code();
      check(`workspace ${w}px: a fresh exam shows the skeleton, still after a reload, and a saved draft wins over it`, /midterm_quiz_q1/.test(fresh) && /midterm_quiz_q1/.test(reopened) && draft === '// my draft', `${fresh.length}/${reopened.length} chars, draft "${draft.slice(0, 12)}"`);
      await wp.evaluate((x) => document.querySelector('.CodeMirror').CodeMirror.setValue(x), ex.questions[0].skeleton);
      check(`workspace ${w}px: question, signature, examples table and notes are visible with the editor`, seen.head && seen.stmt && seen.table && seen.notes && seen.editor && seen.sig && seen.rows === ex.questions[0].examples.length, JSON.stringify(seen));
      if (w === 390) {
        await wp.evaluate((x) => document.querySelector('.CodeMirror').CodeMirror.setValue(x), ex.questions[0].solution_full);
        await wp.click('#submit');
        await wp.waitForFunction(() => /Autograder results/.test(document.querySelector('#dock-body').textContent) && !/running/.test(document.querySelector('#dock-body').textContent), null, { timeout: 60000 });
        const rows = await wp.$$eval('#dock-body .test', (t) => t.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
        check('a submission shows the per-test results view (compilation, each example, hidden tests, rules, code, total)', rows.length >= 6 && /Compilation.*passed/.test(rows[0]) && /Example 1.*passed/.test(rows[1]) && /Submitted code/.test(rows[rows.length - 1]) && (await wp.$('#dock-body .ag-total')) !== null, rows.length + ' rows');
        await wp.click('.dock-tabs [data-tab="subs"]');
        check('submission history lists the submission with Results and Load code', (await wp.$$('#dock-body [data-view]')).length === 1 && (await wp.$$('#dock-body [data-restore]')).length === 1);
      }
      await c.close();
    }
  }

  // --- no third-party font or analytics requests: only the site itself and cdnjs (CodeMirror)
  {
    const c = await browser.newContext(); const fp = await c.newPage(); const hosts = new Set();
    fp.on('request', (r) => hosts.add(new URL(r.url()).host));
    await fp.goto(BASE + '#home', { waitUntil: 'networkidle' }); await fp.goto(BASE + '#e01'); await fp.waitForSelector('#start'); await fp.click('#start'); await fp.waitForSelector('.CodeMirror');
    const fontsOk = await fp.evaluate(() => document.fonts.check('16px "IBM Plex Sans"') && document.fonts.check('700 20px "IBM Plex Sans Condensed"'));
    const allowed = new Set([new URL(BASE).host, 'cdnjs.cloudflare.com', '']);
    const odd = [...hosts].filter((h) => !allowed.has(h));
    check('requests go only to the site and cdnjs (no Google Fonts, no analytics); self-hosted fonts load', odd.length === 0 && fontsOk, odd.join(' ') || 'hosts: ' + [...hosts].join(' '));
    await c.close();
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
