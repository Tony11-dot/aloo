# aloo · الوو

Practice for getting better at computer science: LeetCode-style **alooCode** problems, coding-interview rounds and
practice exams in C (in the format of the Technion course 234114 / 234117), compiled in the browser and graded on hidden
tests. Static site: no server of its own, code never uploaded. Optional accounts (Google, GitHub, email) keep progress
(best scores, streaks) on every device through Firebase; see CLAUDE.md, "Accounts and progress". Also **Bagrut CS (C#)**: 31 Bagrut questions on chains of
nodes and queues, in two tabs (18 practice questions written for aloo, 13 retold from real papers), solved in the page
with a real C# compiler (Roslyn) running in the browser; recursion questions are traced (multiple choice).

- Live (GitHub Pages, once published): https://tony11-dot.github.io/aloo/
- Live (claude.ai artifact): https://claude.ai/artifact/ERJ7xbyEXSGymRNFNyPv8F

## What's inside

| | |
|---|---|
| **Workflow** | The exam screen has a **code editor** that loads the chosen question's skeleton and keeps a draft per question; **Submit** grades the editor's code and **Upload file**, right beside it on every question, grades a file from your own IDE (CLion, VS Code, ...) the same way and puts its code in the editor; the starter files (`mt_q1.c`..`mt_q3.c`, example tests, the exam as a PDF) download from the exam. Every submission has a full results view and history; the Compiler page stays as a scratchpad. |
| **PDFs** | `public/exams/pdf/eXX-he.pdf` and `eXX-en.pdf` (A4, cover with instructions + one question per page), printed at build time from the site's own print view (`#print-eXX-he`), so they match the exam screen. Unofficial: no Technion branding. |
| **Exams** | 20 midterms × 3 questions (33/33/34 pts), 75 min, Hebrew + English statements. Skeletons follow the course format: `midterm_quiz_qN`, `read_arr`, `printIDontKnow()` (20%). No 2D arrays. |
| **Homework** | The course's homework sets (`content/hNN/`, `#homework`) in the order given, graded the way Gradescope compares: output byte for byte, `main` must return 0, the set's rules (no arrays, 16-line functions, allowed headers) checked. A set still open shows its model solution only after its deadline. |
| **Debugger** | A **Debug** button beside Submit on every C question and on the Compiler page, with CLion's controls and keys (breakpoints on line numbers, F8 step over, F7 step into, Shift+F8 step out, F9 resume, plus Shift+F7 step back). The program is compiled with the same compiler, instrumented (`src/cdbg.js`) and run once in the worker, recording every statement and every value; the page then replays any step. Shows the stack frames as in the course's memory diagrams, arrays as cells with their index variables, pointers as arrows, linked lists as chains, the heap with leaks and dangling pointers, a trace table and the call (recursion) tree. |
| **Compiler** | [xcc/wcc](https://github.com/tyfkda/xcc) compiled to WebAssembly (`public/cc.wasm`, streamed and cached compiled in IndexedDB), running on our own WASI shim, plus C99 `scanf`/`printf` overrides (`compiler/aloo_scanf.c`, `aloo_printf.c`) checked against gcc. Programs get gcc's 8 MB C stack. |
| **Grader** | Web Worker: compile once, run each test with a 1 s limit, 256 MB of memory and a 25 s budget per question; infinite loops are killed and the worker respawned. Each submission gets a results view (compilation, every example with a diff, hidden tests in practice mode, code rules, the submitted code); finishing grades the last submission on all hidden tests. |
| **Code rules** | Static checks for library calls, globals, `static`, and a modified `main` — flagged like the manual review. |
| **Bagrut (C#)** | `content/bNNN/` (practice, written for aloo) and `content/rNNN/` (retold from real papers, a tab of their own): Bagrut-style skeletons with the Unit4 `Node<T>`/`Queue<T>` classes, levels 1–4 (3 = the real 899381 papers). Recursion is traced in multiple-choice questions, never written; no question has a class of its own. Roslyn + .NET 8 compiled to WebAssembly (`public/csharp/`, built by `tools/build_csharp.js` from `csharp/`), in a module worker. The no-arrays rule gives 0, as on the paper. Solved in the editor, or in Visual Studio and uploaded as `Program.cs`. |
| **Test quality** | Every question: model solution identical under gcc (+ASan/UBSan) and the browser compiler on all tests; 1–3 deliberately buggy `wrong_*.c` solutions that the tests must catch; the empty stub must fail most tests. |

## Layout

```
src/            the web app: shell.html, style.css, app.js (UI, router, grader, debugger panel), worker.js, wasi.js,
                cdbg.js (the debugger: C instrumenter, recorder, replay)
content/eXX/    exam sources: exam.json + q1..q3/{meta.json, skeleton.c, solution.c, gen.py, wrong_*.c}
content/bNNN/   Bagrut practice questions (C#): exam.json + q1..q3/{meta.json, skeleton.cs, solution.cs, gen.py, wrong_*.cs},
                or q1/meta.json alone for a trace question (multiple choice)
content/rNNN/   Bagrut questions from real papers, the same layout
csharp/         the C# toolchain: AlooCs (Roslyn for the browser), Native (the build's reference checker), Shared (Unit4.cs, Core.cs)
compiler/       xcc browser bundle (wccfiles.zip, MIT) + aloo_scanf.c, aloo_printf.c
vendor/         CodeMirror 5 stylesheet (inlined into the page)
tools/          build_toolchain.js, build_exams.js, build_site.js, build_pdfs.js, fetch_fonts.js, rules_audit.js, wcc.js (compile/run C in Node), make_social.js, paths.js
tests/e2e.cjs   Playwright end-to-end checks against public/
tests/compiler_diff.cjs   the in-browser compiler vs gcc on generated programs (scanf, printf, integers, arrays, malloc)
tests/debugger.cjs        the debugger: every C program in content/ prints the same under it; values shown at known steps
public/         GENERATED deployable site (committed; GitHub Pages serves it)
build/          GENERATED scratch (git-ignored): build/artifact/index.html for claude.ai
docs/           CONTENT_SPEC.md — how exams are written and validated
```

## Commands

Requirements: Node ≥ 20, Python 3, gcc or clang (on macOS the Xcode command-line tools' `gcc` is fine).

```bash
npm install && npx playwright install chromium   # once, for the browser tests
npm run build        # toolchain -> all exams (validated) -> site -> PDFs -> rules audit
npm test             # end-to-end: every exam's model solutions must score 100, timeouts, downloads, phone layout
npm run test:quick   # same checks on two exams
npm run test:compiler # in-browser compiler vs native gcc
npm run test:debugger # the debugger: same output as a plain run on every C program, right values (--quick: one in ten)
npm run serve        # http://localhost:8080
node tools/build_exams.js content/e07      # rebuild + validate one exam
node tools/build_exams.js content/e07/q2   # validate one question (fast)
node tools/wcc.js file.c input.txt         # compile and run C exactly like the site does
npm run csharp                             # rebuild the browser's C# compiler (needs the .NET 8 SDK)
```

Never edit `public/` by hand: change `src/` or `content/` and rebuild.

## Publishing

`.github/workflows/pages.yml` deploys `public/` on every push to `main`. One-time: repo **Settings → Pages → Source:
GitHub Actions**. The site works on any static host (it must be served over http(s), not opened as a file).

## Credits

- C compiler: xcc by tyfkda — MIT (`compiler/LICENSE.xcc.txt`)
- Editor: CodeMirror 5 — MIT
- C# compiler: Roslyn and the .NET runtime (.NET Foundation) — MIT
- Fonts: IBM Plex Sans / Sans Condensed / Sans Hebrew / Mono, Reem Kufi — SIL OFL; self-hosted on the published site (`vendor/fonts/`, licences included, refresh with `node tools/fetch_fonts.js`). The claude.ai artifact build still loads them from Google Fonts. Formulas use STIX Two Math (SIL OFL, the official woff2 from github.com/stipub/stixfonts, `vendor/fonts/stix-two-math.woff2`) so brackets and roots stretch in Chrome.
- Exams, tests, solutions and design © 2026 Tony ([@Tony11-dot](https://github.com/Tony11-dot)).
  Not affiliated with the Technion, Gradescope/Turnitin or Graderscoop.
