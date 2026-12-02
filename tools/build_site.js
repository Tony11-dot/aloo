// Assemble the site from src/ and the built exams:
//   public/index.html            full HTML document (GitHub Pages / any static host)
//   public/exams/index.json      exam list for the home page
//   public/skeletons/aloo_eXX/   each exam as plain files (mt_q1..3.c, example tests, questions)
//   public/.nojekyll             serve files as-is on GitHub Pages
//   build/artifact/index.html    the same page as a fragment, for publishing as a claude.ai Artifact
// Needs public/toolchain.json (npm run toolchain) and public/exams/eXX.json (npm run exams).
'use strict';
const fs = require('fs');
const path = require('path');
const P = require('./paths');

const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const scriptSafe = (s) => s.replace(/<\/script/gi, '<\\/script');

// 1. page fragment
let page = read(P.SRC, 'shell.html');
const parts = {
  '/*__CM_CSS__*/': read(P.VENDOR, 'codemirror-5.65.16.min.css'),
  '/*__STYLE__*/': read(P.SRC, 'style.css'),
  '/*__WASI__*/': scriptSafe(read(P.SRC, 'wasi.js')),
  '/*__WORKER__*/': scriptSafe(read(P.SRC, 'worker.js')),
  '/*__APP__*/': scriptSafe(read(P.SRC, 'app.js')),
};
for (const [k, v] of Object.entries(parts)) {
  if (!page.includes(k)) throw new Error('placeholder missing in shell.html: ' + k);
  page = page.split(k).join(v);
}
fs.mkdirSync(path.join(P.BUILD, 'artifact'), { recursive: true });
fs.writeFileSync(path.join(P.BUILD, 'artifact', 'index.html'), page);

// 2. full document for normal hosting
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 64"><path d="M40 14 C24 14 15 22 15 32 C15 42 24 50 40 50" fill="none" stroke="#101A2F" stroke-width="7.5" stroke-linecap="round"/><path d="M55 26.5 A8 8 0 0 1 55 37.5M61 21.5 A15 15 0 0 1 61 42.5" fill="none" stroke="#E2A400" stroke-width="4" stroke-linecap="round"/></svg>';
const doc = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n' +
  '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(favicon) + '">\n</head>\n<body>\n' + page + '\n</body>\n</html>\n';
fs.writeFileSync(path.join(P.PUBLIC, 'index.html'), doc);
fs.writeFileSync(path.join(P.PUBLIC, '.nojekyll'), '');

// 3. exam index
const exDir = path.join(P.PUBLIC, 'exams');
const files = fs.readdirSync(exDir).filter(f => /^e\d\d\.json$/.test(f)).sort();
if (!files.length) throw new Error('no public/exams/eXX.json: run `npm run exams` first');
const exams = files.map(f => JSON.parse(read(exDir, f)));
fs.writeFileSync(path.join(exDir, 'index.json'), JSON.stringify({
  exams: exams.map(e => ({
    id: e.id, title_en: e.title_en, title_he: e.title_he, subtitle_en: e.subtitle_en, duration_min: e.duration_min, difficulty: e.difficulty,
    questions: e.questions.map(q => ({ n: q.n, title_en: q.title_en, title_he: q.title_he, points: q.points, topics: q.topics, tests: q.tests.length })),
  })),
}));

// 4. exam folders (same layout as the page's "Download exam folder" button)
const pad2 = (n) => (n < 10 ? '0' : '') + n;
const fmtMin = (m) => Math.floor(m / 60) + ':' + pad2(Math.round(m % 60));
const SK = path.join(P.PUBLIC, 'skeletons');
fs.rmSync(SK, { recursive: true, force: true });
for (const ex of exams) {
  const dir = path.join(SK, 'aloo_' + ex.id);
  fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
  for (const q of ex.questions) {
    fs.writeFileSync(path.join(dir, `mt_q${q.n}.c`), q.skeleton);
    q.examples.forEach((e, i) => {
      fs.writeFileSync(path.join(dir, 'tests', `q${q.n}_example${i + 1}_in.txt`), e.input + '\n');
      fs.writeFileSync(path.join(dir, 'tests', `q${q.n}_example${i + 1}_out.txt`), e.output);
    });
  }
  const md = (lang) => `# ${lang === 'he' ? ex.title_he : ex.title_en}\n\n` + ex.questions.map(q =>
    `## ${lang === 'he' ? `שאלה ${q.n} (${q.points} נקודות): ${q.title_he}` : `Question ${q.n} (${q.points} points): ${q.title_en}`}\n\n` +
    (lang === 'he' ? q.statement_he : q.statement_en) + '\n\n' +
    q.examples.map((e, i) => `### ${lang === 'he' ? 'דוגמה ' : 'Example '}${i + 1}\n\nInput:\n\`\`\`\n${e.input}\n\`\`\`\nOutput:\n\`\`\`\n${e.output}\n\`\`\`\n${(lang === 'he' ? e.explain_he : e.explain_en) || ''}\n`).join('\n')).join('\n\n');
  fs.writeFileSync(path.join(dir, 'questions_he.md'), md('he'));
  fs.writeFileSync(path.join(dir, 'questions_en.md'), md('en'));
  fs.writeFileSync(path.join(dir, 'README.txt'), `aloo · Midterm ${ex.id.slice(1)} · ${ex.title_en}\n\n` +
    `Time: ${fmtMin(ex.duration_min)} h. Implement midterm_quiz_qN in each mt_qN.c. Do not change main.\n` +
    'Only printf/scanf (and the given malloc/free) are allowed. No global or static variables.\n' +
    'If you do not know a question, uncomment printIDontKnow() at the top of main for 20% of its points.\n\n' +
    'Compile and run an example:\n  gcc -std=c99 -Wall mt_q1.c -o q1\n  ./q1 < tests/q1_example1_in.txt\n\n' +
    'Submit on aloo to run the hidden tests (about 200 per question): paste your code or use "Load file" in the exam workspace.\n');
}

const kb = (p) => (fs.statSync(p).size / 1024).toFixed(0) + ' KB';
const tests = exams.reduce((a, e) => a + e.questions.reduce((b, q) => b + q.tests.length, 0), 0);
console.log(`public/index.html ${kb(path.join(P.PUBLIC, 'index.html'))} | ${exams.length} exams, ${tests} hidden tests | skeleton folders: ${exams.length} | artifact fragment: build/artifact/index.html`);
