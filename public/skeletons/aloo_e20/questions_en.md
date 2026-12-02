# Pick, Pair, Balance

## Question 1 (33 points): Delete k digits

Given a non-negative integer `n`, we delete **exactly** `k` of its digits; the remaining digits keep their original order and form a new number.

For example, from `2931` with `k = 1` we can obtain `931`, `231`, `291` or `293`; the largest of them is `931`.

Implement a function with the signature:

```c
long long midterm_quiz_q1(long long n, int k);
```

The function receives `n` and `k` and returns the **largest** number that can be obtained by deleting exactly `k` digits of `n`.

**Notes:**
- You are given a program that reads `n` and then `k` from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^18` and `0 <= k < d`, where `d` is the number of digits of `n` (so at least one digit always remains). The number `0` has one digit.
- If the remaining digits start with zeros, the zeros are simply not written (for example, deleting the `1` of `100` leaves `00`, which is the number `0`).
- Required complexity: `O(d²)` time or better. Trying every possible set of deleted digits does not meet the requirement.

### Example 1

Input:
```
2931 1
```
Output:
```
931
```
Deleting the leading 2 lets the 9 become the first digit.

### Example 2

Input:
```
1432219 3
```
Output:
```
4329
```
4 digits remain. The first one is the largest among the first four digits (1, 4, 3, 2), i.e. 4; continuing in the same way gives 4, 3, 2, 9.

### Example 3

Input:
```
10200 2
```
Output:
```
200
```
Deleting the 1 and the first 0 leaves 200.


## Question 2 (33 points): Distinct letter pairs

An **adjacent pair** of an array of letters is a pair of consecutive letters `arr[i], arr[i+1]`. Two adjacent pairs are considered the same only if they consist of the same letters **in the same order**: the pairs `ab` and `ba` are different.

For example, the array `{'b', 'a', 'n', 'a', 'n', 'a'}` has 5 adjacent pairs: `ba`, `an`, `na`, `an`, `na`. Only **3** of them are distinct: `ba`, `an` and `na`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the number of **distinct** adjacent pairs in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only lowercase English letters and `1 <= n <= 100,000`.
- Required complexity: `O(n)` time, with an auxiliary array whose size does not depend on `n`.
- Two-dimensional arrays are not allowed (they are not part of the material): think how to give each of the `26 * 26` possible pairs its own index in a one-dimensional array.
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
6
b a n a n a
```
Output:
```
3
```
The pairs are ba, an, na, an, na; the distinct ones are ba, an and na.

### Example 2

Input:
```
4
a b b a
```
Output:
```
3
```
ab, bb and ba are all different: the order inside a pair matters.

### Example 3

Input:
```
1
z
```
Output:
```
0
```
A single letter has no adjacent pairs.


## Question 3 (34 points): Longest balanced block

An array contains only the values `0` and `1`. A **block** of the array (one or more consecutive elements `arr[i], ..., arr[j]`) is **balanced** if it contains the same number of `0`s and `1`s.

For example, in the array `{1, 1, 0, 1, 1, 0, 0}` the block of indices 1–6, `{1, 0, 1, 1, 0, 0}`, is balanced and has length 6. No balanced block is longer, since the whole array has four `1`s and only three `0`s.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` values, each of them `0` or `1`, and returns the length of the longest balanced block, or `0` if there is no balanced block.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and that every element is `0` or `1`.
- Required complexity: `O(n)` time. You may allocate an auxiliary array of size `O(n)` with `malloc` (remember to `free` it), or use an array whose size is a `#define` constant based on the maximal `n`.
- Hint: define the **balance** of a prefix `arr[0..p-1]` as (the number of `1`s) minus (the number of `0`s) in it. When do two prefixes enclose a balanced block?

### Example 1

Input:
```
7
1 1 0 1 1 0 0
```
Output:
```
6
```
The block of indices 1–6 has three 0s and three 1s.

### Example 2

Input:
```
4
0 1 0 1
```
Output:
```
4
```
The whole array is balanced.

### Example 3

Input:
```
3
1 1 1
```
Output:
```
0
```
There are no 0s at all, so no block is balanced.
