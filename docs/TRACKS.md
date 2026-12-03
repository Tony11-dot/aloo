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
