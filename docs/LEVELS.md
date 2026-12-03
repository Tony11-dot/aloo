# aloo — the four levels

Every exam has `"difficulty": 1 | 2 | 3 | 4` in `exam.json`. The site shows it as:

| Level | Name          | What it means |
|-------|---------------|---------------|
| 1     | Warm-up       | Well below the midterm. Builds the habits the midterm assumes. |
| 2     | Easier        | One step below the midterm. |
| 3     | Midterm level | **Indistinguishable from a real 234114/7 midterm** in difficulty, length and style. |
| 4     | Harder        | Above the midterm: complexity requirements, two-pointer/sliding-window/prefix-sum ideas, tricky parsing. |

Level 3 is the anchor. It is calibrated on the real midterms from winter 2022/23 through winter 2025/26 (11 papers, kept
outside the repo in `~/Downloads/MidtermPrep/בחני אמצע-20261201/`). Never copy a real question: write original ones
that a student could not tell apart from the real thing by difficulty.

## What the real midterms look like (the level-3 target)

- 3 coding questions, 33 / 33 / 34 points, 75–90 minutes. Each is one function in a given skeleton.
- A question is short: a one-to-three-sentence definition, one to three worked examples (often a small table: input,
  output, why), the signature, and a few notes ("you are given a program that reads …", "you may assume …").
- **No complexity requirements.** Nested loops (`O(n²)`) are always fine. Inputs are small. One paper even says "you do
  not need to sort the array or change it".
- Typical solution: 8–25 lines, at most one small helper, one or two loops, sometimes a counting array of 26 or 128.
- The trickiness is in **definitions and edge cases**, not algorithms: ties (return the smallest), values outside the
  array count as 0, `k` may be 0 or negative, a number with one digit, an empty array, negative values.

Patterns that appear in the real papers (paraphrased, by slot):

- **Q1, numbers and digits:** sum of the digits of a real number with at most 3 decimals; strictly increasing digits;
  perfect number (sum of proper divisors equals the number); abundant number (sum of divisors > 2n); repeated digit sum
  down to one digit; compare two dates given as day/month/year (return -1/0/1); count Mersenne primes `2^k - 1` up to n
  (`long long`); count the distinct letters in a char array.
- **Q2, arrays and chars with counting:** an array where every value v occurs exactly v times; count letters with as many
  smaller letters to the left as bigger letters to the right; every character of a key array appears in another array;
  how many characters (ASCII 0–127) occur exactly k times (k may be 0 or negative); how many grades are above the
  average; sort lowercase letters; the second smallest *distinct* value; merge two sorted arrays; count the perfect
  numbers in an array.
- **Q3, an array definition with boundaries or a small transform:** central difference `0.5*(a[i+1]-a[i-1])` with
  outside values 0; weighted 5-point smoothing with outside values 0; count adjacent pairs whose sum is k; the most
  frequent value (ties: the smallest, negatives allowed); for each element, how many positive elements are smaller
  (printed through a given helper); rotate right k times where k is the maximum (printed through a given helper); is a
  char array sorted under a custom alphabet `order[26]`; average of the last three numbers of a stream read until EOF.

Level-3 exams should feel like a fresh paper from this list: one digits/number question, one counting question, one
array-definition question, each with a precise definition, ties and boundaries spelled out, and no complexity demand.

## Level 1 — Warm-up

One idea, one loop (or one loop plus a tiny check). No ties, no tricky boundaries beyond n = 1. 5–10 minutes each.
Examples of the size: count the even digits of a number; the index of the largest element (first one on ties); is the
array non-decreasing; count the vowels in a char array; reverse the digits of a number; sum of the elements at even
indices; count the elements equal to x.

## Level 2 — Easier

A real-midterm *shape* with one less twist. Two loops or a simple nested loop, one or two edge cases. 10–15 minutes
each. Examples of the size: the second largest value (values may repeat; return the largest value smaller than the
maximum); how many elements are strictly greater than the average (integer arithmetic); is the char array a palindrome;
the longest run of equal elements; days between two times on the same day; the number of distinct values in a sorted
array; the digit that appears most (ties: the smallest).

## Level 4 — Harder

What e01–e20 mostly are: an `O(n)` or `O(1)`-memory requirement where the natural answer is `O(n²)`, sliding windows,
prefix sums, binary search, in-place rearrangement, parsing. Keep the requirement explicit in the notes.

## Every level: examples must match the question

- Each example's `input` is exactly what the given program reads, and its `output` is exactly what the solution prints
  (the build checks this).
- Each `explain_en` / `explain_he` talks about **that** input and **that** output: the same numbers, the same letters, the
  same count. No leftover values from an earlier draft.
- A worked example inside the statement (e.g. "the array `{…}` gives 3") must give the result the solution gives for that
  array, and must use the same rule the statement defines.
- The English and Hebrew versions say the same thing with the same numbers.
