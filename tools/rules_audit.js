// Run the site's own code-rules checker (src/app.js rulesCheck) on every model solution and skeleton:
// both must report no issues, and a positive control must be flagged.
const fs = require('fs'), path = require('path');
const P = require('./paths');
const rulesCheck = require('./site_rules');
const dir = path.join(P.PUBLIC, 'exams');
let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => /^(?:[efiyz]\d\d|p\d{3})\.json$/.test(f)).sort()) {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const q of e.questions) {
    if (q.kind === 'choice') continue;
    const w1 = rulesCheck(q.solution_full, q.skeleton, q), w2 = rulesCheck(q.skeleton, q.skeleton, q);
    if (w1.length || w2.length) { bad++; console.log(e.id, 'Q' + q.n, JSON.stringify(w1), JSON.stringify(w2)); }
  }
}
// sanity: a solution with strlen/global/static/changed main must be flagged
const s = `#include <stdio.h>\nint g = 3;\nstatic int h;\nint midterm_quiz_q1(int n){ return strlen("x") + n; }\nint main(){ printf("%d", midterm_quiz_q1(2)); return 0; }`;
console.log('positive control:', rulesCheck(s, '#include <stdio.h>\nint midterm_quiz_q1(int n);\nint main(){ int n; scanf("%d",&n); printf("%d", midterm_quiz_q1(n)); return 0; }'));
// a loop in a recursion-only question and a write to a read-only array must be flagged too
const sk = `#include <stdio.h>\nint exam_q4(int arr[], int n);\nint main(){ int a[3] = {1, 2, 3}; printf("%d", exam_q4(a, 3)); return 0; }\nint exam_q4(int arr[], int n) { return 0; }`;
const loopy = sk.replace('int exam_q4(int arr[], int n) { return 0; }', 'int exam_q4(int arr[], int n) { int s = 0; for (int i = 0; i < n; i++) s += arr[i]; return s; }');
const writes = sk.replace('int exam_q4(int arr[], int n) { return 0; }', 'void swap(int* x, int* y) { int t = *x; *x = *y; *y = t; }\nint exam_q4(int arr[], int n) { swap(&arr[0], &arr[n - 1]); return arr[0]; }');
const reads = sk.replace('int exam_q4(int arr[], int n) { return 0; }', 'int exam_q4(int arr[], int n) { int best = arr[0]; for (int i = 1; i < n; i++) if (arr[i] <= best) best = arr[i]; return best; }');
const q4 = { signature: 'int exam_q4(int arr[], int n);', no_loops: true, readonly_array: true };
const lw = rulesCheck(loopy, sk, q4), ww = rulesCheck(writes, sk, q4), rw = rulesCheck(reads, sk, { signature: q4.signature, readonly_array: true });
console.log('loop control:', lw.filter(x => /loop/.test(x)).length, '· write control:', ww.filter(x => /Changes arr/.test(x)).length, '· read-only reader flagged:', rw.length);
if (!lw.some(x => /loop/.test(x)) || !ww.some(x => /Changes arr/.test(x)) || rw.length) { console.log('rules controls failed', lw, ww, rw); process.exit(1); }
console.log(bad ? bad + ' questions with false positives' : 'no false positives');
if (bad) process.exit(1);
