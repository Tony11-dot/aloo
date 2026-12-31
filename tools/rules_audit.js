// Run the site's own code-rules checker (src/app.js rulesCheck) on every model solution and skeleton:
// both must report no issues, and a positive control must be flagged.
const fs = require('fs'), path = require('path');
const P = require('./paths');
const rulesCheck = require('./site_rules');
const dir = path.join(P.PUBLIC, 'exams');
let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => /^(?:[efhiqyz]\d\d|[pbr]\d{3})\.json$/.test(f)).sort()) {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const q of e.questions) {
    if (q.kind === 'choice') continue;
    const check = q.lang === 'cs' ? rulesCheck.cs : rulesCheck;
    // a homework set before its deadline publishes no model solution (solutions_after): check the one in content/,
    // which stays on the machine that builds it (git-ignored while the set is open)
    let sol = q.solution_full;
    if (sol === undefined && e.solutions_after) {
      const local = path.join(P.ROOT, 'content', e.id, 'q' + q.n, 'solution.c');
      if (!fs.existsSync(local)) { console.log(e.id, 'Q' + q.n, 'model solution held until', e.solutions_after, 'and not on this machine: not checked'); continue; }
      sol = fs.readFileSync(local, 'utf8');
    }
    const w1 = check(sol, q.skeleton, q);
    // a C# skeleton is flagged only as unwritten (it scores 0, like an empty answer on the Bagrut), never for a rule
    const w2 = check(q.skeleton, q.skeleton, q).filter((w) => !(q.lang === 'cs' && /skeleton as it was given/.test(w)));
    if (w1.length || w2.length || (q.lang === 'cs' && check(q.skeleton, q.skeleton, q).length !== 1)) { bad++; console.log(e.id, 'Q' + q.n, JSON.stringify(w1), JSON.stringify(w2)); }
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
// homework: an array where the set forbids them, a 17-line function under a 16-line limit, a header outside the three
// allowed, and a forbidden call must each be flagged; the same program within the rules must not
const hsk = '#include <stdio.h>\n\nint main() {\n    return 0;\n}\n';
const hok = '#include <stdio.h>\n#include <stdbool.h>\n\nint main() {\n    int n = 0;\n    while (scanf("%d", &n) == 1) {\n        printf("%d\\n", n);\n    }\n    return 0;\n}\n';
const hq = { hw: true, whole_program: true, no_arrays: true, forbid: ['malloc'], forbid_why: 'No malloc in this set.', max_fn_lines: 16, signature: 'int main()' };
const longFn = 'int f(int x) {\n' + Array.from({ length: 17 }, (_, i) => '    x += ' + i + ';\n').join('') + '    return x;\n}\n';
const hw = [rulesCheck(hok.replace('int n = 0;', 'int n = 0, a[3] = {0};'), hsk, hq), rulesCheck(hok.replace('int main() {', longFn + '\nint main() {'), hsk, hq),
  rulesCheck(hok.replace('#include <stdbool.h>', '#include <string.h>'), hsk, hq), rulesCheck(hok.replace('int n = 0;', 'int n = 0; free(malloc(4));'), hsk, hq), rulesCheck(hok, hsk, hq)];
console.log('homework controls: array', hw[0].length, '· long function', hw[1].length, '· header', hw[2].length, '· forbidden call', hw[3].length, '· clean', hw[4].length);
if (!hw[0].some(x => /array/.test(x)) || !hw[1].some(x => /lines long/.test(x)) || !hw[2].some(x => /string\.h/.test(x)) || !hw[3].some(x => /malloc/.test(x)) || hw[4].length) { console.log('homework rules controls failed', hw); process.exit(1); }
// per-question allowed functions ("lib"): HW4 Q1 allows only malloc/free/exit from stdlib.h, so calloc
// and realloc the STUDENT writes are flagged; but a calloc inside an unchanged PROVIDED helper (as in
// HW4 Q3's readArray) is not the student's and is never flagged, whatever the question's lib allows.
const q1lib = { hw: true, whole_program: true, lib: ['stdio.h', 'malloc', 'free', 'exit'] };
const q1sk = '#include <stdio.h>\n#include <stdlib.h>\nint main() { return 0; }\n';
const q1bad = '#include <stdio.h>\n#include <stdlib.h>\nint main() { int* a = malloc(4); int* b = calloc(2, 4); a = realloc(a, 8); free(a); free(b); return 0; }\n';
const q1w = rulesCheck(q1bad, q1sk, q1lib);
const q3sk = '#include <stdio.h>\n#include <stdlib.h>\nstatic int* readArray(int n) { int* v = calloc((size_t)n, sizeof(int)); return v; }\nint main(void) { int n; if (scanf("%d", &n) != 1) return 0; int* a = readArray(n); free(a); return 0; }\n';
const q3provided = rulesCheck(q3sk, q3sk, { hw: true, lib: ['stdio.h', 'malloc', 'free', 'exit'] }); // calloc only in the given helper
const q3own = rulesCheck('#include <stdio.h>\n#include <stdlib.h>\nint main(void) { int* a = calloc(2, 4); free(a); return 0; }\n', q1sk, { hw: true, whole_program: true, lib: ['stdio.h', 'stdlib.h'] }); // calloc the student writes, allowed by stdlib.h
const q1calloc = q1w.some(x => /Calls library functions/.test(x) && /calloc/.test(x)), q1realloc = q1w.some(x => /realloc/.test(x)), q1malloc = q1w.some(x => /malloc\(\)/.test(x));
const q3provFlag = q3provided.some(x => /Calls library functions/.test(x)), q3ownFlag = q3own.some(x => /Calls library functions/.test(x));
console.log('per-question lib: Q1 calloc flagged', q1calloc, '· Q1 realloc flagged', q1realloc, '· Q1 malloc allowed', !q1malloc, '· Q3 provided calloc not flagged', !q3provFlag, '· Q3 student calloc (stdlib) allowed', !q3ownFlag);
if (!q1calloc || !q1realloc || q1malloc || q3provFlag || q3ownFlag) { console.log('per-question library controls failed', { q1w, q3provided, q3own }); process.exit(1); }
// C# (Bagrut): a loop in a recursion-only question, an array in a no-arrays question, and an edited given part
const csk = 'using System;\nusing Unit4.CollectionsLib;\npublic class Program\n{\n    public static int F(Queue<int> q)\n    {\n        return 0;\n    }\n' + rulesCheck.CS_GIVEN + '\n    public static void Main() { System.Console.Write(F(new Queue<int>())); }\n}\n';
const cLoop = csk.replace('return 0;', 'int s = 0; while (!q.IsEmpty()) s += q.Remove(); return s;');
const cArr = csk.replace('return 0;', 'int[] a = new int[3]; return a[0];');
const cMain = csk.replace('System.Console.Write(F(new Queue<int>()));', 'System.Console.Write(7);');
const cClean = csk.replace('return 0;', 'return q.IsEmpty() ? 0 : q.Head();');
const cq = { no_loops: true, no_arrays: true };
const cw = [rulesCheck.cs(cLoop, csk, cq), rulesCheck.cs(cArr, csk, cq), rulesCheck.cs(cMain, csk, cq), rulesCheck.cs(cClean, csk, cq), rulesCheck.cs(cLoop, csk, {}), rulesCheck.cs(csk.replace('return 0;', '// my answer\n        return 0;'), csk, cq)];
console.log('C# controls: loop', cw[0].length, '· array', cw[1].length, '· given changed', cw[2].length, '· clean', cw[3].length, '· loop allowed', cw[4].length, '· unwritten', cw[5].length);
if (!cw[0].some(x => /loop/.test(x)) || !cw[1].some(x => /array/.test(x)) || !cw[2].some(x => /given code/.test(x)) || cw[3].length || cw[4].length || !cw[5].some(x => /skeleton as it was given/.test(x))) { console.log('C# rules controls failed', cw); process.exit(1); }
console.log(bad ? bad + ' questions with false positives' : 'no false positives');
if (bad) process.exit(1);
