# aloo — the three tracks and question sources

The first letter of an exam folder decides its track. Everything else in `docs/CONTENT_SPEC.md` (skeleton style, gen.py,
mutants, examples that match the question, the course rules) applies to every track.

| Folder | Track     | Questions | Points            | `duration_min` | Function     | Levels (`difficulty`)                           |
|--------|-----------|-----------|-------------------|----------------|--------------|-------------------------------------------------|
| `eNN`  | Midterm   | 3         | 33 / 33 / 34      | 75             | `midterm_quiz_qN` | 1 Warm-up · 2 Easier · 3 Midterm level · 4 Harder |
| `fNN`  | Final     | 4         | 25 / 25 / 25 / 25 | 180            | `exam_qN`    | 1 Warm-up · 2 Easier · 3 Final level · 4 Harder  |
| `iNN`  | Interview | 2         | 50 / 50           | 45             | `interview_qN` | 1 Easy · 2 Medium · 3 Hard                      |

The student's files are `mt_qN.c` (midterm), `exam_qN.c` (final) and `interview_qN.c` (interview).
Build one question with `node tools/build_exams.js content/f01/q2`, a whole exam with `node tools/build_exams.js content/f01`.

## Every question names its source

`meta.json` must have `"source"`: a plain name, never a link or a file name.

- `"Claude"`: written for aloo.
- `"Technion"`: taken from a real 234114/234117 exam and rewritten in aloo's format. **Requires `"source_ref"`**, e.g.
  `"Winter 2025/26 · Moed A · Q2"`.
- `"LeetCode"`: a well-known LeetCode problem, retold in aloo's words. `"source_ref"` is the problem's title, e.g. `"Two Sum"`.
- Another plain name when that is the truth (e.g. `"Codeforces"`).

`"source_ref"` is optional short plain text for the others. The site shows both on the question and in the PDF.

Never paste the original wording. A Technion question keeps the task, the definitions, the complexity requirements and
(adapted to our I/O) the examples, but the statement is rewritten in English and Hebrew in aloo's style. A LeetCode
problem gets its own statement and its own examples.

One exception, at Tony's request (14 Dec 2026): the course quizzes (`qNN`, below) keep the course's own Hebrew
questions and options, because they are the course's end-of-week quizzes, kept as they were asked.

## Finals (`content/fNN/`)

Calibrated on the real computerized finals (Winter 2022/23 to Winter 2025/26), all on Tony's disk in
`~/Downloads/מבחנים-20261203/` (PDFs, official solutions, skeleton files in the zips). What they look like:

- 4 questions × 25 points, 3 hours, one C file per question, `printIDontKnow` = 20%, CLion + Gradescope.
- **Q1: complexity.** Two or three short functions (`f1`, `f2`, `f3`); for each, the student picks the letter of its
  time complexity and of its extra-space complexity from a fixed table (a–z, below). Typical tricks: a loop whose step
  squares or doubles, nested loops with a halving outer loop, recursion with two calls on `n/2`, `malloc` inside a loop,
  `aux(n*n*n)`. State any assumption the real papers state (`printf`/`free` are `Θ(1)`; `malloc(k)` takes `Θ(1)` time
  and `Θ(k)` space).
- **Q2, Q3: algorithms with complexity requirements.** Binary search variants, two pointers, sliding window, counting
  arrays/histograms, sorting-based ideas, strings (`char*`, `char**`), 2D arrays with `#define N`. The statement ends with
  the requirement, e.g. "Time complexity: `O(n log n)` (an `O(n²)` solution gets partial credit). Extra space: `O(1)`."
  The autograder cannot measure complexity; the requirement is still stated, as on the real paper.
- **Q4: recursion.** Backtracking (mazes, subsets, placements, partitions) or "recursion only, no loops". When the
  question forbids loops set `"no_loops": true` in `meta.json`: the build refuses a solution with `for`/`while`/`do`
  outside the skeleton's own code, and the site gives 0 to a submission that uses a loop there (as the course does).
- When a question permits a library function (e.g. "you may use `strlen` from string.h in this question only"), list it
  in `meta.json` as `"allow": ["strlen"]`: the build and the site's rules check then accept it for that question.
- Levels: **3 = a real Technion final**. Technion reproductions get the level the paper deserves (usually 3, 4 if it is
  clearly above the usual). 1 and 2 lead up to it; 4 goes past it.

### The complexity question (`"kind": "complexity"`)

`meta.json` adds `"kind": "complexity"` and `"parts"`, one entry per answer, in order:

```json
"kind": "complexity",
"parts": [
  {"en": "f1: time", "he": "f1: זמן"}, {"en": "f1: extra space", "he": "f1: מקום נוסף"},
  {"en": "f2: time", "he": "f2: זמן"}, {"en": "f2: extra space", "he": "f2: מקום נוסף"}
],
"examples": [],
"signature": "char exam_q1(int part);"
```

The statement shows the functions in fenced ```c blocks and says what to answer. **Do not put the letter table in the
statement**: the site adds it under every complexity question. `gen.py` prints exactly `["1", "2", ..., "P"]`.
Each part is worth an equal share of the 25 points. No `wrong_*.c` is needed (one is welcome).

`skeleton.c`:

```c
#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

char exam_q1(int part);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int part;
    if (scanf("%d", &part) != 1) return 1;
    printf("%c", exam_q1(part));
    return 0;
}

// Replace each '?' with the letter (a-z) of your answer from the table.
char exam_q1(int part) {
    switch (part) {
        case 1: return '?'; // f1: time complexity
        case 2: return '?'; // f1: extra space complexity
        case 3: return '?'; // f2: time complexity
        case 4: return '?'; // f2: extra space complexity
    }
    return '?';
}
```

`solution.c` is the same file with the right letters, and a one-line reason after each (`// k: the outer loop runs n
times, the inner one n times`).

The table, exactly as on the real papers (the site renders it; use these letters):

| | | | | | |
|---|---|---|---|---|---|
| a `Θ(1)` | b `Θ(log log n)` | c `Θ(log n)` | d `Θ(log² n)` | e `Θ(√n)` | f `Θ(√n · log n)` |
| g `Θ(n)` | h `Θ(n log n)` | i `Θ(n log² n)` | j `Θ(n^1.5)` | k `Θ(n²)` | l `Θ(n² log log n)` |
| m `Θ(n² log n)` | n `Θ(n³ log n)` | o `Θ(n³)` | p `Θ(n⁴)` | q `Θ(2^√n)` | r `Θ(2^(n/3))` |
| s `Θ(2^(n/2))` | t `Θ(3^(n/3))` | u `Θ(3^(n/2))` | v `Θ(2ⁿ)` | w `Θ(n · 2ⁿ)` | x `Θ(3ⁿ)` |
| y `Θ(n² · 3ⁿ)` | z `Θ(n³ · 3ⁿ)` | | | | |

Every answer must be one of these 26. Pick functions whose answer is unambiguous.

## Interviews (`content/iNN/`)

A round is two problems of the same level, 45 minutes, written in C with the same skeleton style (so the same grader
and `printIDontKnow` work).

- `"source": "LeetCode"`, `"source_ref"`: the problem's LeetCode title.
- `"companies"`: 1–4 companies that candidates widely report being asked this problem at (Google, Amazon, Meta,
  Microsoft, Apple, Bloomberg, Adobe, Uber, …). Only list a company you are confident about; fewer is better than a guess.
  The site labels it "Reported at", not as an official fact.
- Levels follow LeetCode's label for the problem: 1 Easy, 2 Medium, 3 Hard. The round's `difficulty` is that level.
- C has no hash map in this course: pick problems that work with arrays, counting arrays (letters, small values),
  sorting, two pointers, sliding window, binary search, prefix sums, a stack in an array, 1D/2D dynamic programming,
  recursion/backtracking, intervals, matrices. No linked lists or trees (they need structs).
- State the expected complexity in the notes the way an interviewer would ("Aim for `O(n)` time and `O(1)` extra space").

## Speed

Grading runs in the browser: the build fails if one test takes more than 250 ms in the browser compiler or all of a
question's tests together take more than 8 s. Keep backtracking inputs small (grids up to about 6×6, up to about 12
elements to choose from) and large arrays to a few thousand elements.

## Multiple choice (`"kind": "choice"`)

Used by the physics finals (every question) and by the CS finals' complexity question. No skeleton, tests or gen.py:
`meta.json` alone (plus figures).

```json
{
  "kind": "choice",
  "title_en": "Throwing a life ring", "title_he": "זריקת גלגל הצלה",
  "statement_en": "Markdown with TeX: a mass $m$ moves at $\\vec v_0 = v_0\\hat x$ ... What is $\\vec v_r$?",
  "statement_he": "...",
  "points": 8.33, "topics": ["kinematics", "relative motion"], "difficulty": 3,
  "source": "Technion", "source_ref": "Spring 2026 · Moed A · Q1",
  "figures": ["fig1.png"],
  "parts": [ { "options": [ {"en": "$\\vec v_r = -10\\,\\hat x\\ [m/s]$", "he": "..."}, ... ], "answer": 3 } ],
  "explanation_en": "Short worked solution (from the official solution), with TeX.", "explanation_he": "..."
}
```

- Emphasis as on the paper: `**bold**`, `*italic*`, `__underline__`.
- Formulas: TeX between `$…$` (inline) or `$$…$$` (display). The build turns them into MathML (KaTeX), so any TeX
  KaTeX knows works: `\frac`, `\sqrt`, `\vec`, `\hat`, `\cdot`, `\omega`, `\left( \right)`, units as `[m/s]` or `\,\mathrm{m/s}`.
  In JSON every backslash is doubled (`"\\frac{1}{2}"`). A literal dollar sign is `\$`.
- `parts`: one entry per answer. A physics question has one part; its prompt is in the statement. A complexity
  question has one part per answer (`"prompt_en": "f1: time"`, `"options": "bigO"`, `"answer": "k"`).
- `answer` is the 0-based index of the right option (or the letter for `"bigO"`). Keep the paper's option order. When the official key accepted several options, `answer` is the list of their indices (`[1, 4]`); any of them counts as right.
- `figures`: PNG/JPG/SVG next to `meta.json`, under 600 KB, white background, cropped tight around the drawing.
  The site shows them under the statement, in order.
- Points: equal shares that sum to 100 (12 questions → `8.33` each; the build accepts a total within 0.1 of 100).

## Physics finals (`content/yNN/`), Physics 1M (114071)

Calibrated on the real finals in `~/Downloads/aloo exams/Physics exams for aloo/` (2004–2026, one folder per year,
each paper with its solution). Recent papers: 12 multiple-choice questions × 6 options (א–ו), equal weight, 3 hours,
"2 A4 formula sheets and a calculator", numeric questions "choose the closest answer", `g = 10 m/s²`, `c = 3·10⁸ m/s`.

- `exam.json`: `{"title_en": "Spring 2026 · Moed A", "title_he": "אביב תשפ״ו · מועד א׳", "subtitle_en": "...",
  "duration_min": 180, "difficulty": 3, "instructions_en": [...], "instructions_he": [...]}`. The instructions are
  the paper's own rules in our words (number of questions, weights, materials, constants), shown on the cover.
- Every question `"source": "Technion"`, `"source_ref": "Spring 2026 · Moed A · Q3"`. Statement, options and
  figure as on the paper (the figure cropped from the PDF), Hebrew as on the paper and an English translation, the
  answer from the official solution, and a short explanation from it.
- Levels: 3 for a typical paper; 4 only when clearly harder.
- **Master copies.** Some PDFs are the course's master copy ("טור 0"): the right answer is always the first option.
  If the key is all or nearly all א, shuffle each question's options with `random.Random("yNN-Q<n>")` (Python),
  keep "none of these / cannot be known" options last, keep every "(answer X)" / "(תשובה X)" note in step and
  check by script that the key still points at the same option (y45, y57). Options drawn in a figure with printed
  letters are not shuffled.
- **When the paper is not enough**, say so in `source_ref`: `(option corrected)` when no printed option is right or
  two are identical (y47 Q11, y58 Q7), `(options written for aloo)` when the paper printed none, `(answers worked
  out for aloo)` when there is no official solution (y43; every answer re-solved). Several options accepted by the
  official key → an answer list. Typos stay as printed; a question that needs the previous one gets one short
  italic context line. Options never carry their own letter or number; options that refer to other options by
  number are reworded to our letters (or to the statement's own numbered items, y60 Q12).
- **Every paper gets an independent review** before release: each question compared with the page image (Hebrew
  word for word, formulas, options, figure complete), every answer re-derived, strings scanned for control
  characters (a single backslash in JSON turns `\f`, `\n`, `\t`, `\r` in `\frac`, `\nabla`, `\theta`, `\rho` into
  one).
- Formulas render in STIX Two Math; units in brackets stay italic like the recent papers (`[m/s]`).

## alooCode (`content/pNNN/`), the LeetCode-style shelf

One problem per folder, three-digit ids (`p001`…). `exam.json`: `{"title_en", "title_he", "subtitle_en" (one line),
"duration_min": 20 | 35 | 50 (Easy | Medium | Hard, a suggested time), "difficulty": 1 | 2 | 3, "fn": "twoSum"}`.
`q1` is a normal code question whose function is the `fn` name (camelCase, like LeetCode), 100 points, with
`"topics"` from this list: Array, String, Hash Table (counting arrays), Math, Two Pointers, Sliding Window, Binary
Search, Sorting, Prefix Sum, Stack, Matrix, Recursion, Backtracking, Dynamic Programming, Greedy, Bit Manipulation,
Simulation, Linked List (array-based), Intervals. `"source": "LeetCode"`, `"source_ref"`: the LeetCode title.
Our own statement and examples, C skeleton in the house style (printIDontKnow kept), ~200 tests, 1–3 mutants.

### From the course (`"category": "course"`, `p071`…`p086`)

The weekly exercises of Intro to CS 234114/7 (weeks 6–10), in the course's topic order: pointers, arrays and
functions; dynamic memory and strings; complexity; recursion. Each keeps the course's signature, requirements and
complexity limits (`Θ(log n)` for `find_min`, `Θ(n log n)` time and `Θ(log n)` space for `stable_shuffle`), with
`"source": "Technion"`, `"source_ref": "Course exercise · Week N"`, and a course `main` that prints what the grader
compares. Where the course's own main can't be graded, it is adapted and the statement says how:

- `strcmp` is `my_strcmp` (the library's name is taken) and prints only the sign of the result.
- `randWord` is graded on properties over thousands of words (lengths 1–10, letters a–z, all lengths and letters
  seen), with `"allow": ["rand"]`.
- The recursion exercises set `"no_loops": true` (the course gives a loop 0) and keep `n <= 2000`, and `n <= 300`
  where the recursion prints. Programs get gcc's 8 MB C stack (`--stack-size`, the same in src/worker.js and
  tools/wcc.js; xcc's default 8 KB trapped a `printf` in every frame at about 500 deep), so the limit is now the
  JavaScript engine's call stack, about 12,500 frames under Node and different in each browser: the caps stay well
  under it.
- The two helpers the course suggests (`calcWeight` in `maxWeight`, the block exchange in `stable_shuffle`) are
  written inside the function, because the site shows only the function as the model solution.

The shelf shows the category's note; the week is in `source_ref`.

## Course quizzes (`content/qNN/`)

The course's end-of-week Moodle quizzes, one exam per topic in course order: `q01` pointers, arrays and functions
(week 6), `q02` dynamic memory (week 7), `q03` strings (week 8), `q04` time and space complexity (weeks 9–10),
`q05` recursion (week 10). Multiple choice only (`"kind": "choice"`), `"source": "Technion"`, `"source_ref":
"End-of-week quiz · Week N · QM"`, equal points summing to 100, 1–12 questions.

- The questions and options stay in the course's Hebrew; `*_en` is a translation for the English interface.
  Explanations are short and ours.
- "Mark every true statement" questions become one true/false part per statement (options `נכון` / `לא נכון`).
- Where the course gave only the right answer, the wrong options are aloo's, and the explanation says so
  ("התשובות השגויות נוספו ב-aloo").
- An answer the key does not settle keeps a visible `⚠` on its line and in the explanation, and accepts either
  answer (`"answer": [0, 1]`).
- Two questions asking the same fact are one question (week 7 Q3 and Q4); `source_ref` names both.
- An open question becomes true/false lines and says it was open in the original (week 10 Q5).
- The week 9 complexity code is rewritten from the quiz as one question with five `bigO` parts.

## Homework (`content/hNN/`)

The course's homework sets (Intro to CS 234114/7, winter 2026/27), one exam per set in the order they were given:
`h01` HW1, `h02` HW2, `h03` HW3, each question in the set's order with the set's points. Tony, 14 Dec 2026: "make
sure the hidden tests there actually give you the grade that gradescope gives". `"source": "Technion"`,
`"source_ref": "HWN · Winter 2026/27 · QM"`; the statements keep the set's rules and notes, in English and Hebrew.

- **Graded like Gradescope.** `"exact": true` compares the output byte for byte (only `\r` is dropped): capitals,
  spaces and newlines count, and a missing last newline only passes where the set says so (`"final_newline":
  "either"`). `main` must return 0, as the sets require; a non-zero exit fails the test, with the reason shown.
  Every homework question sets `"hw": true` and `"exact": true`; the build refuses one without them.
- HW1 and HW2 ask for whole programs (`"whole_program": true`): the skeleton is an empty `main`, the model solution
  the whole file. HW3 asks for functions under the set's `main`, rebuilt from the PDF (the set's own skeleton files
  were not attached: replace them with the real ones when we have them).
- The set's rules are checked on the student's code and shown as warnings: headers `stdio.h`, `stdbool.h`,
  `stdlib.h` only, `"no_arrays"`, `"forbid"` with `"forbid_why"`, `"max_fn_lines"` (16 in HW3, braces excluded).
  Gradescope's manual style review and its compiler warnings are not modeled.
- 200 hidden tests per question, mixed by case of the statement (every rule, edge cases, long inputs). The build
  proves every `wrong_*.c` (a plausible bug) fails a test and the empty skeleton fails at least half.
- `"two_answers": true` (whole-program homework only): the statement allows exactly two outputs (HW1 Q2, real or
  not). The build then requires both, each in at least 30% of the tests, in place of "4 distinct outputs".
- `"solutions_after": "YYYY-MM-DD"` in exam.json: before that date the build serves no model solution (`solution`
  empty, no `solution_full`) and the results page says when it comes. h03 waits for 27 Dec 2026 (HW3 is open and
  individual until 26.12); its `solution.c` and `wrong_*.c` are in .gitignore until then, as this repo is public.
  The date is read when the exam is built: on 27.12, drop the .gitignore lines, rebuild h03 and commit it.
- No `I_dont_know`: the sets have none, so a homework skeleton must not contain `printIDontKnow`.

## Physics midterms (`content/zNN/`)

Physics 1M has no graded midterm (the syllabus: "אין בוחן אמצע"; an optional, ungraded practice exam mid-semester), so
these are aloo's own practice midterms (`"source": "Claude"`), in the finals' style: multiple choice, 6 options (א–ו),
8 questions × 12.5 points, `duration_min` 120, the same paper instructions (two A4 formula sheets, a calculator,
`g = 10 m/s²`, "choose the closest answer"). Material: the first half of the course only (weeks 1–6 of the syllabus):
dimensional analysis and vectors; kinematics in 2D and circular motion; Newton's laws with drag and simple harmonic
motion; reference frames (Galilean transformation, accelerating frames and d'Alembert's force, effective gravity,
rotating frames: centrifugal and Coriolis forces); path integrals, work, kinetic energy and the work-energy theorem;
conservative forces, potential energy, central forces, power, energy conservation. No momentum, rigid bodies or
relativity. Levels 1–4 as in LEVELS.md (3 = the level of the real finals' questions on these topics).

Drawings for original questions are SVG files written by hand (clean lines, labelled with the question's symbols in
italic, arrows for vectors, hatching for walls and floors), checked by rendering them; same for original physics
finals at levels 1, 2 and 4 (`yNN` after the real papers, `"source": "Claude"`).

## Bagrut CS (`content/bNNN/`, `content/rNNN/`), C#, the Israeli matriculation exam 899381

Tony, 9 Dec 2026: Bagrut questions on chains of nodes and queues, recursive and iterative, in **C#** with the course's
`Unit4.CollectionsLib` classes, solved in the page: a real C# compiler (Roslyn from .NET 8, compiled to WebAssembly)
runs in a module worker, so nothing is downloaded or uploaded by the student.

Same day, Tony: "make sure questions don't have classes, and in the recursion, it's only what the function returns,
not a code; and come up with questions not all from Bagruts; if there are from Bagruts, put them in a different
place, to distinguish". So:

- **Two tabs.** Practice (`bNNN`, `#bagrut`, track `bagrut`): questions written for aloo, `"source": "Claude"`.
  Bagrut papers (`rNNN`, `#bagrut-papers`, track `bagrut-papers`): questions retold from real papers, each with
  `"source": "Bagrut 899381, adapted"` and `"source_ref"` (the sitting and question: `"Summer 2024 · Q6"`). The build
  refuses a paper question in `bNNN` and a question without a paper in `rNNN`.
- **Recursion is traced, never written.** A recursion question is multiple choice (`"kind": "choice"`, as in
  CONTENT_SPEC): the statement prints the method in a ```` ```csharp ```` block (and `@chain`/`@queue` inputs), and each
  part asks what a call returns, what the structure is after it, what the method does in general, or its complexity.
  Nothing is written or compiled; the page shows the answer sheet instead of the editor, and in practice a mark turns
  green or red at once. The methods to write are iterative; the build refuses `"no_loops"` in a Bagrut part. Every
  answer that a run can give was checked on .NET before the question was written (the method ran, the marked option is
  what it printed and no other option is), and the options are in a fixed shuffled order.
- **No classes.** No question brings a class of its own: the build refuses any type in a skeleton other than
  `Program` and the given reader `TestIO`. The paper's ranges question (Summer 2022 · Q4, `r010`) keeps its ranges as
  pairs of nodes in a `Node<int>` chain (low, high, low, high, …) instead of a `Range` class.

- Three-digit ids (`b001`…, `r001`…), one Bagrut question per folder with 1–3 parts (`q1`…`q3`, like סעיפים א–ג; the parts'
  points sum to 100). `exam.json`: `{"title_en", "title_he", "subtitle_en", "duration_min": 10 | 15 | 20 | 30 | 40,
  "difficulty": 1–4}`. Levels: 1 Warm-up, 2 Easier, 3 Bagrut level (calibrated on the Ministry's papers 2016–2024,
  chapter 2: two questions out of three or four, 25 points each), 4 Harder.
- Per part: `meta.json`, `skeleton.cs`, `solution.cs`, `gen.py`, `wrong_*.cs`. `meta.json` as in CONTENT_SPEC plus
  `"signature"` (the method header as the paper prints it: `public static bool IsMagic(Queue<int> q, int m)`, PascalCase),
  optional `"no_arrays": true` (no array, `List`, `Node`, …; `"no_loops"` is not used in Bagrut parts: recursion is
  traced). A retold paper question (`rNNN`) has `"source": "Bagrut 899381, adapted"` and `"source_ref": "Summer 2024 · Q4"`.
- A program is the student's part (the method, under `// Write your code here (you can change the next line):`), then
  the line `// ---- Given: do not change anything below this line ----`, then the given part: methods the question
  gives (`Size`, part 1's method in part 2), `Main` (reads a test, calls the method, prints the answer; then the queue or
  chain when the question says it must be kept), and `TestIO` (reads "n, then n values" for a chain from its first node
  or a queue from its head; prints `true`/`false`, `4 -> 9 -> null`, `[5, 11, 6]`). The given part is identical in
  `skeleton.cs` and `solution.cs`.
- Grading (`src/app.js`; the loop and array checks are shared with the build via `tools/site_rules.js`): the student's part is always graded with
  the skeleton's own given part. 0 points for an array or linked list in a `no_arrays`
  part, the skeleton as given, or the same first line of output on every hidden test while the tests expect different
  answers (`return false;`). Otherwise points × passed ÷ total, like the other tracks.
- Solving in Visual Studio (Tony, 9 Dec 2026: "a place to submit the Program.cs, if a student wants to solve in ide
  no web"): under the results, a card offers the skeleton as `Program.cs` and takes an uploaded `Program.cs` (`.cs`
  only, UTF-8 or the Hebrew Windows code page an older Visual Studio uses). A file with the "Given" line is graded like
  Submit. A file without it, from the student's own project (`csPrepare`/`csAdopt` in `src/app.js`): the class that
  declares the part's method goes, with the file's usings, into `namespace AlooStudent` as
  `class Program : global::Program`, and the skeleton's Main reaches it through `using static AlooStudent.Program`.
  Left out: its `Main`, its copies of the methods and types the question gives (part 1's method, `TestIO`), its other
  classes (a copied `Node<T>`). The namespace keeps Visual Studio's `using System.Collections.Generic` (whose
  `Queue<T>` clashes with Unit4's) away from the given code; an alias keeps `TestIO` the skeleton's. A
  top-level-statements file (.NET 6+) works too: its functions become the class's methods. The adopted file is what
  is stored and graded ("Submitted code" shows it, with a note). The same applies to a whole Visual Studio file
  pasted into the editor. A file with no class declaring the method is refused with the reason. Every part, in four
  Visual Studio file styles, scores 100 through the browser's compiler.
- Tests: the answer is the first line of output. A true/false part keeps both answers between 35% and 65% of its tests
  (the build checks it). A part that demands a complexity gets large tests, last in the list, that a slower solution
  cannot finish in the 1-second limit (r010: chains of 80,000–150,000 numbers (twice as many range nodes), described as `large n k seed` and built
  by `TestIO.Large`, so the input stays small; an O(N²) answer scores 70).
- The build (`tools/build_cs_question.js`): the solution compiles without warnings and runs on .NET (the reference,
  `csharp/Native`), and gives the same output in the browser's compiler run under Node (`tools/cs_check.mjs`), at most
  250 ms per test and 8 s per part; examples match; every `wrong_*.cs` fails a test or breaks the part's rule.
- The compiler: `node tools/build_csharp.js` (needs the .NET 8 SDK, no workloads) publishes `csharp/AlooCs` to
  `public/csharp/fw-<hash>/` (about 20 MB, 7.6 MB gzipped, committed) and builds the native checker (not committed;
  `build_exams.js` builds it when missing). `build_site.js` copies `src/cs-worker.js` to
  `public/csharp/worker-<hash>.js`. A stack overflow ends the .NET runtime: the worker reports the test as a runtime
  error and the grader continues in a fresh worker.
- Statements: Bagrut register in both languages (the paper's own phrases where it has them: "חובה לשמור על מבנה התור",
  "אין להשתמש במערך או ברשימה מקושרת. פתרון הכולל שימוש בהם לא יזוכה בנקודות"). `@chain lst: 4 9 1` and
  `@queue q: 5 11 6 | ראש | סוף` lines draw the structures. A table of the Unit4 operations is attached to every
  C# question.
