// Assemble the site from src/ and the built exams:
//   public/index.html            full HTML document (GitHub Pages / any static host)
//   public/exams/index.json      exam list for the home page
//   public/.nojekyll, 404.html, robots.txt, social.png   Pages housekeeping and the link-preview image
//   build/artifact/index.html    the same page as a fragment, for publishing as a claude.ai Artifact
// Needs public/toolchain.json (npm run toolchain) and public/exams/eXX.json (npm run exams).
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./paths');

const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const scriptSafe = (s) => s.replace(/<\/script/gi, '<\\/script');

// 0. the C# worker (Bagrut track): public/csharp/worker-<build>.js loads the compiler from public/csharp/fw-<build>/
// (tools/build_csharp.js). Both names carry the build, so a browser never mixes an old worker with a new compiler.
const csDir = path.join(P.PUBLIC, 'csharp');
const csBuild = fs.existsSync(path.join(csDir, 'build.json')) ? JSON.parse(read(csDir, 'build.json')).build : null;
if (!csBuild) throw new Error('public/csharp/build.json missing: run `node tools/build_csharp.js` first');
const csWorker = 'worker-' + csBuild + '.js';
for (const f of fs.readdirSync(csDir)) if (/^worker-.*\.js$/.test(f) && f !== csWorker) fs.rmSync(path.join(csDir, f));
fs.writeFileSync(path.join(csDir, csWorker), read(P.SRC, 'cs-worker.js').split('__CS_FRAMEWORK__').join('fw-' + csBuild));

// 1. page fragment
let page = read(P.SRC, 'shell.html');
const parts = {
  '/*__CM_CSS__*/': read(P.VENDOR, 'codemirror-5.65.16.min.css'),
  '/*__STYLE__*/': read(P.SRC, 'style.css'),
  '/*__WASI__*/': scriptSafe(read(P.SRC, 'wasi.js')),
  '/*__WORKER__*/': scriptSafe(read(P.SRC, 'worker.js')),
  '/*__APP__*/': scriptSafe(read(P.SRC, 'app.js').split('__CS_WORKER__').join('csharp/' + csWorker)),
};
for (const [k, v] of Object.entries(parts)) {
  if (!page.includes(k)) throw new Error('placeholder missing in shell.html: ' + k);
  page = page.split(k).join(v);
}
fs.mkdirSync(path.join(P.BUILD, 'artifact'), { recursive: true });
fs.writeFileSync(path.join(P.BUILD, 'artifact', 'index.html'), page);

// 2. full document for normal hosting
const SITE = 'https://tony11-dot.github.io/aloo/';
const TITLE = 'aloo · Technion 234114/234117 midterm and final practice';
// Counts for the description come from the built exams (npm run exams runs first).
const builtExams = fs.readdirSync(path.join(P.PUBLIC, 'exams')).filter(f => /^(?:[efiyz]\d\d|[pbr]\d{3})\.json$/.test(f));
const nOf = (c) => builtExams.filter(f => f[0] === c).length;
const DESC = `Practice the Technion C exams (234114 / 234117): ${nOf('e')} midterms and ${nOf('f')} finals in the course format, ${nOf('i')} coding-interview rounds, ${nOf('p')} alooCode problems, ${nOf('b')} computer science Bagrut questions in C#, ${nOf('y')} Physics 1M finals, C and C# compilers that run in your browser, and a Gradescope-style autograder. Free, no sign-up, nothing leaves your device.`;
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 64"><path d="M40 14 C24 14 15 22 15 32 C15 42 24 50 40 50" fill="none" stroke="#101A2F" stroke-width="7.5" stroke-linecap="round"/><path d="M55 26.5 A8 8 0 0 1 55 37.5M61 21.5 A15 15 0 0 1 61 42.5" fill="none" stroke="#E2A400" stroke-width="4" stroke-linecap="round"/></svg>';
// The fragment starts with its own <title>, <meta> and <link> tags (for the claude.ai artifact); in a full document they belong in <head>.
const headTags = [];
const body = page.replace(/^(?:<title>[^\n]*<\/title>|<meta [^\n]*>|<link [^\n]*>)\n/gm, (m) => { if (!/<title>|name="description"|claude:viewport|fonts\.g/.test(m)) headTags.push(m.trim()); return ''; });
// Content-Security-Policy as a <meta> (GitHub Pages cannot send headers). The app is one inline script, allowed by its
// hash, so a script injected into the page would not run. CodeMirror comes from cdnjs (pinned, SRI); the worker is a blob.
const sha = (t) => "'sha256-" + require('crypto').createHash('sha256').update(t).digest('base64') + "'";
// A page framed by another site hides itself and navigates the top window to the real page (no X-Frame-Options on Pages).
const FRAME_GUARD = "if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.replace(window.self.location.href)}catch(e){}}";
const inlineScripts = [...body.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => sha(m[1])).concat(sha(FRAME_GUARD));
const CSP = ["default-src 'none'", `script-src https://cdnjs.cloudflare.com 'wasm-unsafe-eval' ${inlineScripts.join(' ')}`,
  "style-src 'unsafe-inline'", "font-src 'self'", "img-src 'self' data:", "connect-src 'self'",
  "worker-src blob: 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ');
// Fonts are self-hosted on the published site (vendor/fonts -> public/fonts); only the artifact fragment keeps Google Fonts.
const FONT_CSS = read(P.VENDOR, 'fonts', 'fonts.css');
const FONT_PRELOAD = ['ibm-plex-sans-latin-400.woff2', 'ibm-plex-sans-condensed-latin-700.woff2'].map((f) => `<link rel="preload" href="fonts/${f}" as="font" type="font/woff2" crossorigin>`).join('\n');
fs.mkdirSync(path.join(P.PUBLIC, 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(P.VENDOR, 'fonts'))) if (f !== 'fonts.css') fs.copyFileSync(path.join(P.VENDOR, 'fonts', f), path.join(P.PUBLIC, 'fonts', f));
const og = (k, v) => `<meta property="${k}" content="${v}">`;
const doc = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="referrer" content="no-referrer">\n<script>${FRAME_GUARD}</script>\n` +
  `<title>${TITLE}</title>\n<meta name="description" content="${DESC}">\n<meta name="theme-color" content="#101A2F">\n<link rel="canonical" href="${SITE}">\n` +
  [og('og:type', 'website'), og('og:site_name', 'aloo'), og('og:title', TITLE), og('og:description', DESC), og('og:url', SITE), og('og:image', SITE + 'social.png'), og('og:image:width', '1200'), og('og:image:height', '630'),
    og('og:image:alt', 'aloo: Technion midterm practice with a C compiler in your browser and a Gradescope-style autograder')].join('\n') + '\n' +
  `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${TITLE}">\n<meta name="twitter:description" content="${DESC}">\n<meta name="twitter:image" content="${SITE}social.png">\n` +
  headTags.join('\n') + '\n' + FONT_PRELOAD + '\n<style>' + FONT_CSS + '</style>\n' +
  '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n' +
  '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(favicon) + '">\n</head>\n<body>\n' + body + '\n</body>\n</html>\n';
fs.writeFileSync(path.join(P.PUBLIC, 'index.html'), doc);
fs.writeFileSync(path.join(P.PUBLIC, '.nojekyll'), '');
fs.copyFileSync(path.join(P.SRC, 'social.png'), path.join(P.PUBLIC, 'social.png'));
fs.writeFileSync(path.join(P.PUBLIC, 'robots.txt'), `User-agent: *\nAllow: /\n`);
// 404.html: GitHub Pages serves it for any unknown path, so it must not use relative URLs and needs no other file.
fs.writeFileSync(path.join(P.PUBLIC, '404.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found · aloo</title><meta name="robots" content="noindex">
<style>:root{--paper:#F3F5FA;--ink:#101A2F;--ink2:#4B5875;--hl:#FFD43B}@media(prefers-color-scheme:dark){:root{--paper:#0B1120;--ink:#E8EDF7;--ink2:#A3AEC6}}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--paper);color:var(--ink);font:16px/1.55 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Arial,sans-serif;padding:24px}
main{max-width:520px}svg{width:64px;height:51px}h1{font:700 40px/1.1 "IBM Plex Sans Condensed","Arial Narrow",Arial,sans-serif;margin:18px 0 10px}
h1 span{background:linear-gradient(transparent 58%,rgba(255,212,59,.55) 58%,rgba(255,212,59,.55) 92%,transparent 92%)}p{color:var(--ink2);margin:0 0 22px}
a{display:inline-block;padding:11px 18px;border-radius:8px;background:var(--ink);color:var(--paper);text-decoration:none;font-weight:600}a:focus-visible{outline:2px solid #E2A400;outline-offset:3px}</style></head>
<body><main><svg viewBox="0 0 80 64" aria-hidden="true"><path d="M40 14 C24 14 15 22 15 32 C15 42 24 50 40 50" fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round"/><path d="M55 26.5 A8 8 0 0 1 55 37.5M61 21.5 A15 15 0 0 1 61 42.5" fill="none" stroke="#E2A400" stroke-width="4" stroke-linecap="round"/></svg>
<h1>Wrong number. <span>404</span></h1><p>There is no page at this address. The exams, the C compiler and your history are all on the home page.</p>
<a href="${SITE}">Back to aloo</a></main></body></html>
`);

// 3. exam index
const exDir = path.join(P.PUBLIC, 'exams');
const files = fs.readdirSync(exDir).filter(f => /^(?:[efiyz]\d\d|[pbr]\d{3})\.json$/.test(f)).sort();
if (!files.length) throw new Error('no public/exams/<id>.json: run `npm run exams` first');
const exams = files.map(f => JSON.parse(read(exDir, f)));
fs.writeFileSync(path.join(exDir, 'index.json'), JSON.stringify({
  exams: exams.map(e => ({
    id: e.id, track: e.track, subject: e.subject, category: e.category, title_en: e.title_en, title_he: e.title_he, subtitle_en: e.subtitle_en, duration_min: e.duration_min, difficulty: e.difficulty,
    questions: e.questions.map(q => ({ n: q.n, title_en: q.title_en, title_he: q.title_he, points: q.points, topics: q.topics, tests: q.tests.length,
      difficulty: q.difficulty, kind: q.kind, parts: q.parts ? q.parts.length : undefined, source: q.source, source_ref: q.source_ref, companies: q.companies })),
  })),
}));

const kb = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
const tests = exams.reduce((a, e) => a + e.questions.reduce((b, q) => b + q.tests.length, 0), 0);
console.log(`public/index.html ${kb(path.join(P.PUBLIC, 'index.html'))} | ${exams.length} exams, ${tests} hidden tests | artifact fragment: build/artifact/index.html`);
