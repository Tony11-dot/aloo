#!/usr/bin/env node
// The debugger (src/cdbg.js) against the real compiler, in Node.
//   node tests/debugger.cjs           every C program in the repo + the value checks
//   node tests/debugger.cjs --quick   one program in ten + the value checks
// 1. Equivalence: every C model solution, skeleton and deliberately wrong solution in content/ is instrumented,
//    compiled and run on its examples and a few hidden tests; it must print exactly what the plain program prints and
//    end the same way. The instrumentation adds calls between statements and nothing else.
// 2. Values: small programs print their own variables with printf at known points; the debugger must show the same
//    values at the same steps (ints, chars, doubles, arrays, structs, pointers, heap blocks, recursion, returns).
'use strict';
const fs = require('fs');
const path = require('path');
const W = require('../tools/wcc.js');
const D = require('../src/cdbg.js');
const P = require('../tools/paths');

const QUICK = process.argv.includes('--quick');
const ONLY = process.argv.find((a) => /^--only=/.test(a));
let failures = 0, checks = 0;
function check(name, ok, detail) {
  checks++;
  if (!ok) { failures++; console.log(`FAIL  ${name}${detail ? '  — ' + detail : ''}`); }
}

// the same pipeline as the worker (src/worker.js, cmd 'debug')
function debug(src, stdin, opts) {
  const pp = W.preprocess(src, '/home/student/main.c');
  if (!pp.ok) return { error: 'preprocess: ' + pp.stderr };
  let ins;
  try { ins = D.instrument(pp.text, src, '/home/student/main.c'); } catch (e) { if (!(e instanceof D.DbgError)) throw e; return { error: 'instrument: ' + e.message + ' (line ' + e.line + ')' }; }
  const c = W.compile(ins.code);
  if (!c.ok) return { error: 'compile instrumented: ' + c.stderr.slice(0, 1500), code: ins.code };
  const tr = D.record(c.module, ins.dbg, stdin, Object.assign({ wasmBytes: c.bytes }, opts || {}));
  return { tr, dbg: ins.dbg, code: ins.code };
}
const dec = (u8) => Buffer.from(u8).toString('utf8');

// ---------------------------------------------------------------- 1. equivalence
function programs() {
  const out = [];
  for (const id of fs.readdirSync(P.CONTENT).sort()) {
    if (ONLY && !id.startsWith(ONLY.slice(7))) continue;
    const exFile = path.join(P.PUBLIC, 'exams', id + '.json');
    if (!fs.existsSync(exFile)) continue;
    const ex = JSON.parse(fs.readFileSync(exFile, 'utf8'));
    for (const q of ex.questions) {
      if (q.lang === 'cs' || q.kind === 'choice' || !q.solution_full) continue;
      const qdir = path.join(P.CONTENT, id, 'q' + q.n);
      const inputs = q.examples.map((e) => e.input).concat(q.tests.filter((t, i) => i % 40 === 0).map((t) => t.i));
      out.push({ name: `${id}/q${q.n} solution`, src: q.solution_full, inputs });
      const skel = q.skeleton;
      if (skel) out.push({ name: `${id}/q${q.n} skeleton`, src: skel, inputs: inputs.slice(0, 2) });
      if (fs.existsSync(qdir)) for (const f of fs.readdirSync(qdir).filter((f) => /^wrong_.*\.c$/.test(f))) {
        let w = fs.readFileSync(path.join(qdir, f), 'utf8');
        // a wrong_*.c holds only the function, like solution.c: put it into the skeleton the same way the build does
        if (!/\bmain\s*\(/.test(w) && q.solution && q.solution_full.includes(q.solution)) w = q.solution_full.replace(q.solution, w);
        if (/\bmain\s*\(/.test(w)) out.push({ name: `${id}/q${q.n} ${f}`, src: w, inputs: inputs.slice(0, 3) });
      }
    }
  }
  return out;
}

let progs = programs();
if (QUICK) progs = progs.filter((p, i) => i % 10 === 0);
const t0 = Date.now();
let runs = 0, limited = 0, instrFail = 0;
for (const p of progs) {
  const plainC = W.compile(p.src);
  if (!plainC.ok) continue;   // a skeleton that does not compile on its own is not something to debug
  for (const input of p.inputs) {
    const plain = W.exec(plainC.module, input);
    const d = debug(p.src, input, { maxSteps: 3000000, maxBytes: 512 << 20 });
    runs++;
    if (d.error) { instrFail++; check(p.name, false, d.error.split('\n').slice(0, 6).join(' | ')); break; }
    const tr = d.tr;
    if (tr.end.kind === 'limit') { limited++; continue; }
    // a stack overflow comes a few calls earlier under the debugger (its calls use a little more stack): same error, shorter output
    const overflow = plain.kind === 'trap' && /call stack/i.test(plain.trap || '') && /call stack/i.test(tr.end.trap || '');
    // a crash loses what is still in stdio's buffer; the debugger flushes before every step, so it shows that much more
    const out = dec(tr.stdout), crashed = plain.kind === 'trap' && tr.end.kind === 'trap';
    const same = overflow || ((crashed ? out.startsWith(plain.stdout) : out === plain.stdout) && tr.end.kind === plain.kind && (plain.kind !== 'ok' || tr.end.exit === plain.exitCode));
    check(p.name + ' input ' + JSON.stringify(input.slice(0, 30)), same, `plain ${plain.kind}/${plain.exitCode} ${JSON.stringify(plain.stdout.slice(0, 80))} vs debug ${tr.end.kind}/${tr.end.exit} ${JSON.stringify(dec(tr.stdout).slice(0, 80))}`);
  }
}
console.log(`equivalence: ${progs.length} programs, ${runs} runs (${limited} hit the step limit, ${instrFail} not instrumented) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

// ---------------------------------------------------------------- 2. values
// Each program prints "@L name=value" lines; at the step of line L (the first time it is reached after the print),
// the debugger must show name with that text.
function valueCase(name, src, stdin, expects) {
  const d = debug(src, stdin || '');
  if (d.error) { check('values: ' + name, false, d.error); return; }
  const M = new D.Machine(d.dbg, d.tr);
  for (const [k, varName, want] of expects(d)) {
    M.seek(k);
    const got = show(M, varName);
    check(`values: ${name} step ${k} ${varName}`, got === want, `got ${got}, want ${want}`);
  }
  return d;
}
function show(M, name) {
  const st = M.st, f = st.frames[st.frames.length - 1];
  const v = M.visible(f).concat(st.globals).find((x) => M.dbg.vars[x.vid].n === name);
  if (!v) return '(not visible)';
  return fmt(M.value(M.dbg.vars[v.vid].t, v.addr, v.size)) + (v.init ? '' : ' uninit');
}
function fmt(v) {
  if (v.k === 'arr') return '{' + v.els.map(fmt).join(',') + '}';
  if (v.k === 'su') return '{' + v.kids.map((k) => k.n + ':' + fmt(k.v)).join(',') + '}';
  if (v.k === 'ptr') return '->' + v.to.label;
  return v.s;
}
function stepsAt(d, line) { const out = []; for (let k = 0; k < d.tr.n; k++) if (d.dbg.stmts[d.tr.sid[k]].ln === line && d.tr.kind[k] === 0) out.push(k); return out; }

valueCase('scalars', `#include <stdio.h>
int main() {
    int a = -7; unsigned u = 4000000000u; char c = 'z'; char nl = '\\n'; double d = 0.1; float f = 2.5f;
    long long big = 9000000000LL; _Bool b = 1; short s = -3; unsigned char uc = 200;
    int z;
    printf("%d", a);
    z = a;
    return 0;
}
`, '', (d) => { const k = stepsAt(d, 6)[0]; return [[k, 'a', '-7'], [k, 'u', '4000000000'], [k, 'c', "'z'"], [k, 'nl', "'\\n'"], [k, 'd', '0.1'], [k, 'f', '2.5'], [k, 'big', '9000000000'], [k, 'b', 'true'], [k, 's', '-3'], [k, 'uc', "'\\xc8'"], [k, 'z', '0 uninit'], [stepsAt(d, 8)[0], 'z', '-7']]; });

valueCase('loop and arrays', `#include <stdio.h>
int main() {
    int arr[5] = {4, 1, 3};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += arr[i];
    }
    arr[4] = sum;
    return 0;
}
`, '', (d) => { const s6 = stepsAt(d, 6), s5 = stepsAt(d, 5); return [[s6[0], 'i', '0'], [s6[0], 'sum', '0'], [s6[2], 'sum', '5'], [s6[2], 'i', '2'], [s5[s5.length - 1], 'sum', '8'], [stepsAt(d, 8)[0], 'sum', '8'], [d.tr.n - 1, 'arr', '{4,1,3,0,8}'], [stepsAt(d, 8)[0], 'i', '(not visible)']]; });

valueCase('pointers and swap', `#include <stdio.h>
void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}
int main() {
    int x = 1, y = 2;
    int arr[3] = {7, 8, 9};
    int *p = &arr[1];
    swap(&x, &y);
    printf("%d %d", x, y);
    return 0;
}
`, '', (d) => { const s4 = stepsAt(d, 4)[0], s12 = stepsAt(d, 12)[0]; return [[s4, 'a', '->x'], [s4, 'b', '->y'], [s4, 't', '1'], [s12, 'x', '2'], [s12, 'y', '1'], [s12, 'p', '->arr[1]']]; });

valueCase('structs, heap and a linked list', `#include <stdio.h>
#include <stdlib.h>
typedef struct node { int val; struct node *next; } Node;
typedef struct { char name[6]; double grade; } Student;
int main() {
    Node *head = NULL;
    for (int i = 1; i <= 3; i++) {
        Node *n = malloc(sizeof(Node));
        n->val = i * 10; n->next = head; head = n;
    }
    Student s = {"Dana", 97.5};
    int *dyn = malloc(3 * sizeof(int));
    dyn[0] = 5; dyn[1] = 6; dyn[2] = 7;
    free(dyn);
    printf("%d", head->val);
    return 0;
}
`, '', (d) => { const s15 = stepsAt(d, 15)[0], s14 = stepsAt(d, 14)[0]; return [[s15, 'head', '->#3'], [s15, 's', "{name:{'D','a','n','a','\\0','\\0'},grade:97.5}"], [s14, 'dyn', '->#4[0]']]; });

valueCase('recursion and return values', `#include <stdio.h>
int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
int main() {
    int r = fib(4);
    printf("%d", r);
    return 0;
}
`, '', (d) => {
  const M = new D.Machine(d.dbg, d.tr); const rets = [];
  for (let k = 0; k < d.tr.n; k++) if (d.tr.kind[k] === 1) { const st = M.seek(k); const fn = d.dbg.fns[st.frames[st.frames.length - 1].fid]; if (fn.n === 'fib') rets.push(M.scalar(fn.rt, st.ret).s); }
  check('values: fib returns', rets.join(',') === '1,0,1,1,2,1,0,1,3', rets.join(','));
  const calls = M.callTree(); check('values: fib call tree', calls.length === 10 && calls[1].kids.length === 2, String(calls.length));
  return [[stepsAt(d, 8)[0], 'r', '3']];
});

valueCase('scanf and uninitialized', `#include <stdio.h>
int main() {
    int n, total;
    scanf("%d", &n);
    total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    printf("%d", total);
    return 0;
}
`, '417', (d) => [[stepsAt(d, 4)[0], 'n', '0 uninit'], [stepsAt(d, 5)[0], 'n', '417'], [stepsAt(d, 5)[0], 'total', '0 uninit'], [stepsAt(d, 10)[0], 'total', '12']]);

valueCase('dangling pointer to a returned local', `#include <stdio.h>
int *bad(void) {
    int local = 5;
    return &local;
}
int main() {
    int *p = bad();
    printf("%p", (void*)p);
    return 0;
}
`, '', (d) => [[stepsAt(d, 8)[0], 'p', '->local']]);

// the heap over time: free, a pointer left dangling, a leak, a double free
{
  const src = `#include <stdio.h>
#include <stdlib.h>
int main() {
    int *a = malloc(2 * sizeof(int));
    int *b = malloc(sizeof(int));
    int *c = malloc(sizeof(int));
    free(a);
    b = NULL;
    free(c);
    free(c);
    printf("%p", (void*)a);
    return 0;
}
`;
  const d = debug(src, '');
  const M = new D.Machine(d.dbg, d.tr), at = (ln) => stepsAt(d, ln)[0];
  let st = M.seek(at(8));
  const blk = (id) => st.heap.get(id);
  check('heap: free marks the block freed', blk(1) && blk(1).freed && !blk(2).freed, JSON.stringify([...st.heap.values()]));
  const av = st.frames[0].vars.find((v) => d.dbg.vars[v.vid].n === 'a');
  check('heap: a pointer to a freed block is dangling', M.value(d.dbg.vars[av.vid].t, av.addr, av.size).to.kind === 'freed');
  st = M.seek(at(9));
  check('heap: a block nothing points to is leaked', !M.heapReach()[2] && M.heapReach()[3] && !M.heapReach().partial, JSON.stringify(M.heapReach()));
  st = M.seek(at(11));
  check('heap: a second free of the same block is reported', st.bad && st.bad.why === 'double', JSON.stringify(st.bad));
  st = M.seek(at(10));
  check('heap: the first free is not', !st.bad, JSON.stringify(st.bad));
}
// arr[i] in the code: the debugger knows i is an index of arr (drawn under its cell)
{
  const d = debug(`int main() {\n    int arr[4] = {0};\n    int *p = arr;\n    for (int i = 0; i < 4; i++) arr[i] = p[i] + i;\n    return 0;\n}\n`, '');
  const pairs = (d.dbg.idx || []).map((x) => d.dbg.vars[x[0]].n + '[' + d.dbg.vars[x[1]].n + ']').sort().join(' ');
  check('index pairs: arr[i] and p[i]', pairs === 'arr[i] p[i]', pairs);
}

// limits: an infinite loop stops at the step limit, deep recursion too
{
  const d = debug(`int main() { int i = 0; while (1) { i++; } return 0; }`, '', { maxSteps: 5000 });
  check('limit: infinite loop stops', d.tr && d.tr.end.kind === 'limit' && d.tr.n === 5000, d.tr && JSON.stringify(d.tr.end));
  const r = debug(`int f(int n) { return f(n + 1) + 1; } int main() { return f(0); }`, '', { maxSteps: 20000 });
  check('limit: runaway recursion stops (step limit or stack overflow, as in a plain run)', r.tr && (r.tr.end.kind === 'limit' || /call stack/i.test(r.tr.end.trap || '')), r.tr && JSON.stringify(r.tr.end));
  const z = debug(`#include <stdio.h>\nint main() { int a = 5, b = 0;\n int c = a / b;\n printf("%d", c); return 0; }`, '');
  check('runtime error ends the trace at its line', z.tr && z.tr.end.kind === 'trap' && z.dbg.stmts[z.tr.sid[z.tr.n - 1]].ln === 3, z.tr && JSON.stringify(z.tr.end));
  // output without a newline is shown at the next step, not only when the program ends
  const o = debug(`#include <stdio.h>\nint main() {\n    printf("%d", 42);\n    int x = 1;\n    return x - 1;\n}\n`, '');
  check('output so far: printf without a newline shows at the next step', o.tr && o.tr.out[stepsAt(o, 4)[0]] === 2, o.tr && String(o.tr.out[stepsAt(o, 4)[0]]));
}

console.log(`${checks - failures}/${checks} checks passed`);
console.log(failures ? `${failures} FAILED` : 'all checks passed');
process.exit(failures ? 1 : 0);
