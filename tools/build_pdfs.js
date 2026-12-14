// Builds public/exams/pdf/<id>-he.pdf and <id>-en.pdf (A4) for every exam by printing the site's own print view
// (#print-eXX-LANG in src/app.js) with Chromium, so the PDFs are made from exactly what the exam screen shows and cannot drift.
// Needs public/ (npm run site) and Playwright. Two passes per file: the first counts the pages for "check that you have N pages".
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { chromium } = require('playwright');
const P = require('./paths');

const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.png': 'image/png' };
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const f = path.join(P.PUBLIC, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''), req.url.endsWith('/') ? 'index.html' : '');
      if (!f.startsWith(P.PUBLIC) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}
const pageCount = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;

(async () => {
  // `node tools/build_pdfs.js y06 y08` rebuilds only those exams' PDFs; with no ids the whole folder is rebuilt.
  const only = process.argv.slice(2);
  const exams = fs.readdirSync(path.join(P.PUBLIC, 'exams')).filter((f) => /^(?:[efhiqyz]\d\d|[pbr]\d{3})\.json$/.test(f)).map((f) => f.replace(/\.json$/, '')).filter((id) => !only.length || only.includes(id)).sort();
  const outDir = path.join(P.PUBLIC, 'exams', 'pdf');
  if (!only.length) fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const { srv, url } = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const footer = '<div style="width:100%;text-align:center;font-size:9px;font-family:Arial,Helvetica,sans-serif;color:#333"><span class="pageNumber"></span></div>';
  const print = () => page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: footer });
  const dropLuck = () => page.evaluate(() => { const l = document.querySelectorAll('.tp-luck'); l.forEach((e) => e.remove()); return l.length > 0; });
  async function render(id, lang, pages, noLuck) {
    await page.goto(`${url}#print-${id}-${lang}${pages ? '-' + pages : ''}`);
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.printReady === '1', null, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: 'print' });
    if (noLuck) await dropLuck();
    return print();
  }
  let total = 0;
  for (const id of exams) for (const lang of ['he', 'en']) {
    const first = await render(id, lang, 0);
    // The closing "Good luck!" never takes a page of its own (as it did after Spring 2006 Moed B's last question):
    // if the exam is a page shorter without it, it is left off. The cover says it too. Every other PDF is unchanged.
    const noLuck = (await dropLuck()) && pageCount(await print()) < pageCount(first);
    // Chromium stamps the build time into /CreationDate and /ModDate; a fixed stamp of the same length (xref offsets
    // stay valid) makes an unchanged exam give a byte-identical PDF, so a release only commits PDFs that changed.
    const buf = Buffer.from(Buffer.from(await render(id, lang, pageCount(first) - (noLuck ? 1 : 0), noLuck)).toString('latin1')
      .replace(/(\/(?:CreationDate|ModDate) \(D:)\d{14}/g, '$120260101000000'), 'latin1');
    fs.writeFileSync(path.join(outDir, `${id}-${lang}.pdf`), buf);
    total += buf.length;
  }
  await browser.close();
  srv.close();
  console.log(`public/exams/pdf: ${exams.length * 2} PDFs, ${(total / 1024 / 1024).toFixed(1)} MB`);
})().catch((e) => { console.error(e); process.exit(1); });
