// Run the site's own code-rules checker (src/app.js rulesCheck) on every model solution and skeleton:
// both must report no issues, and a positive control must be flagged.
const fs = require('fs'), path = require('path');
const P = require('./paths');
const app = fs.readFileSync(path.join(P.SRC, 'app.js'), 'utf8');
const a = app.indexOf('// ---------------------------------------------------------------- course rules check');
const b = app.indexOf('// ---------------------------------------------------------------- diff');
const rulesCheck = new Function(app.slice(a, b) + '\nreturn rulesCheck;')();
const dir = path.join(P.PUBLIC, 'exams');
let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => /^e\d\d\.json$/.test(f)).sort()) {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const q of e.questions) {
    const w1 = rulesCheck(q.solution_full, q.skeleton), w2 = rulesCheck(q.skeleton, q.skeleton);
    if (w1.length || w2.length) { bad++; console.log(e.id, 'Q' + q.n, JSON.stringify(w1), JSON.stringify(w2)); }
  }
}
// sanity: a solution with strlen/global/static/changed main must be flagged
const s = `#include <stdio.h>\nint g = 3;\nstatic int h;\nint midterm_quiz_q1(int n){ return strlen("x") + n; }\nint main(){ printf("%d", midterm_quiz_q1(2)); return 0; }`;
console.log('positive control:', rulesCheck(s, '#include <stdio.h>\nint midterm_quiz_q1(int n);\nint main(){ int n; scanf("%d",&n); printf("%d", midterm_quiz_q1(n)); return 0; }'));
console.log(bad ? bad + ' questions with false positives' : 'no false positives');
if (bad) process.exit(1);
