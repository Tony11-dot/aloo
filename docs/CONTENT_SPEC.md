# aloo — exam content spec

aloo is a practice site for the Technion course 234114/234117 (Intro to CS, in C). It hosts **midterm-style exams** in the
exact style of the real midterm: 3 coding questions, 75 minutes, a C skeleton per question where the student only
implements `midterm_quiz_qN(...)`, autograded by comparing stdout on ~200 hidden tests.

Reference exam (already built, READ IT FIRST): `content/e01/` — copy its structure, tone and quality bar.

There are three tracks: midterms (`content/eNN/`), finals (`content/fNN/`) and interviews (`content/iNN/`). This file
describes the midterm and everything the tracks share; **`docs/TRACKS.md` adds what differs for finals and interviews**
(question count, points, function names, the complexity question, sources, companies).

## Material (what a student knows by the midterm)
Types, operators, `if`/`switch`, loops, functions, `#define` constants, **1D arrays** (int and char), chars as small ints,
`bool` from stdbool.h, simple complexity (O(n), O(n²), O(log n)). **No 2D arrays. No recursion required. No string library.**
Level: every exam is one of four levels (`docs/LEVELS.md`, READ IT): 1 Warm-up, 2 Easier, 3 Midterm level (calibrated on
the real papers: no complexity requirements, short definitions, ties and boundaries spelled out), 4 Harder.

## Course rules the solutions must obey (they are shown to students as model answers)
- Only `printf`/`scanf` (and the skeleton's `malloc`/`free`). No other library functions (`strlen`, `pow`, `abs`, ...).
- No global or `static` variables. Constants via `#define`. Helper functions are welcome (put them right above the function).
- Clean, idiomatic, readable: meaningful names, short comments explaining the key idea. Match the stated complexity.

## Directory layout — one exam = `content/eXX/` (XX two digits)
```
content/eXX/exam.json
content/eXX/q1/{meta.json, skeleton.c, solution.c, gen.py, wrong_*.c}
content/eXX/q2/...
content/eXX/q3/...
```
### exam.json
`{"title_en": "...", "title_he": "...", "subtitle_en": "one line: what the 3 questions practise", "duration_min": 75, "difficulty": 1|2|3|4}`
(`difficulty` is the exam's level, see `docs/LEVELS.md`.)
Optional keys:
- `"fn_prefix": "mt_q"`: the function names are `mt_q1 … mt_q3` instead of the track's default (`midterm_quiz_qN`). Used
  by exams built on given skeletons that use another naming.
- `"category": "midterm-winter-2026"`: the real winter 2026/27 midterm (e39), retold, every question `"source": "Technion"`.
  Shown as its own shelf filter and badge, "Midterm Winter 2026". A new category is added in `tools/build_exams.js` and
  `CATEGORIES` in `src/app.js`.
- `"category": "predicted"`: an exam built on the surviving skeletons of a midterm whose questions we don't have. The
  site badges it "Predicted", adds a "Predicted" filter, and shows a note in the lobby: "Built on the surviving
  skeletons of a lost midterm. These are informed guesses, not the real questions." plus `"note_en"` (one sentence of
  reasoning) when given.
Titles: short and evocative (2–4 words), e.g. "Peaks & Blocks". No emojis.

### meta.json (per question)
Keys: `title_en`, `title_he`, `points` (33, 33, 34 for q1, q2, q3 — must sum to 100), `difficulty` (the question's level),
`source` (a plain name: `"Claude"` for questions written for aloo, `"Technion"` + `source_ref` for a real exam question; see
`docs/TRACKS.md`), `topics` (array of
short strings), `signature` (exact C prototype), `statement_en`, `statement_he`, `examples` (2–3 items:
`{"input": stdin text, "output": exact expected stdout, "explain_en": "...", "explain_he": "..."}`).
Optional question keys: `"readonly_array": true` when the statement says the array must not be changed ("not even
temporarily"): the site's code-rules check flags any write to the array parameters (directly, through a pointer copy, or
through a helper such as `swap(&arr[i], &arr[j])`), and a `wrong_*.c` that changes the array is accepted when that rule
flags it (its output can be right). `"allow": ["strlen"]` when the question permits a library function. `"no_loops": true`
for recursion-only questions (finals). Every explanation and every worked example in the statement must describe exactly that input and that output (same
numbers, same letters), in both languages (`docs/LEVELS.md`, last section).

Statements use a tiny Markdown subset: paragraphs separated by blank lines, `**bold**`, `*italic*`, `` `code` ``,
fenced ```c blocks, and `- ` bullet lists. Structure them like the real exam (see e01): definition (with a small worked
example if useful) → "Implement a function with the signature:" + code block → what it receives/returns →
**Notes:** bullets (what the given program reads/prints, the guaranteed input bounds, complexity requirement if any,
gotchas). The Hebrew version (`statement_he`) is a faithful, natural translation in the register of a Technion exam
("ממשו פונקציה שחתימתה:", "הערות:", "ניתן להניח ש...", "נתונה לכם תוכנית אשר קוראת..."). Keep code, identifiers and
numbers in Latin script inside backticks.

### skeleton.c
Exactly the course style (copy from e01): includes stdio/stdlib/stdbool, the `DONT_KNOW` define + `printIDontKnow()`,
the prototype, the `read_arr` helper when there is an array (char version reads with `scanf(" %c", ...)`, int version
with `scanf("%d", ...)`; keep the `// Do not change read_arr!!!` comment), `main` with the commented-out
`// printIDontKnow();` first line and the comments "Uncomment the first line in main..." / "Otherwise, do not change
main!!!", then the stub:
```c
int midterm_quiz_qN(...) {
    // Write your code here (you can change the next line):
    return 0;
}
```
`main` reads input, calls the function once, prints the result **without a trailing newline**:
`int` → `printf("%d", ...)`, `bool` → `printf("%d", ...)` (1/0), `long long` → `"%lld"`, `char` → `"%c"`.
For a `void` function that modifies an array in place, main prints the array as space-separated values.
Avoid `double` return values; if a question really needs doubles (e.g. a `double` input), design so the answer is an
integer and the statement bounds the input (e.g. "at most 2 digits after the point").
Input formats: arrays are "n then n values" (whitespace-separated); extra scalars come after the array.
Note: chars are read with `" %c"` which skips whitespace, so char arrays cannot contain spaces — use `_`, `#`, etc.

### solution.c
The skeleton with the stub replaced by the model solution (helpers/`#define`s directly above it). **main must be
byte-identical in meaning to the skeleton's** (the build checks this).

### gen.py
Deterministic test generator: `import json, random`, `random.seed(<unique number>)`, prints ONE JSON list of stdin
strings to stdout. ~200 distinct tests (150–260 accepted). Start with hand-written edge cases (minimum sizes, all-equal,
sorted/reverse, boundaries of the stated bounds, ties, negative numbers if allowed, values that overflow `int` if the
statement warns about it), then a varied random mix of small, medium and a few large cases. Keep the total input size
under ~150 KB per question (hard limit 400 KB): prefer n ≤ 300, a handful up to ~2000.
Inputs must respect every bound stated in the statement (the reference must have no UB: it runs under ASan/UBSan).
Expected outputs must be diverse; the empty stub must pass ≤ 25% of tests (build fails above 50%).

### wrong_*.c (1–3 per question, required)
Complete programs = the solution with one **plausible student mistake** (off-by-one, `>=` vs `>`, int overflow, forgetting
the last element/run, ties handled wrong, integer division, missing edge case...). The build verifies each one fails at
least one hidden test — this proves the tests catch real bugs. If a mutant survives, strengthen gen.py.

## Toolchain facts
- Grading runs in the browser with a small C compiler (xcc/wcc → WebAssembly). The build compiles every solution with
  **both** gcc (+sanitizers) and the browser compiler and requires identical output on every test.
- In the browser compiler `long` is **32-bit**. Use `long long` (`%lld`) for 64-bit values. Never rely on `long`.
- Build & validate: `node tools/build_exams.js content/eXX/qN` (one question, fast) and finally
  `node tools/build_exams.js content/eXX` (whole exam → writes `public/exams/eXX.json`). Iterate until it prints `BUILT`.

## Don'ts
- Don't modify anything outside your own `content/eXX` folders (no edits to the tooling, `public/`, or other exams).
- Midterms: don't copy the real exam questions; write original ones at that level. (Finals may retell a real Technion
  question, marked `"source": "Technion"`; see `docs/TRACKS.md`.)
- Midterms: no 2D arrays, no recursion requirement, no strings library, no file I/O. (Finals cover the whole course.)
