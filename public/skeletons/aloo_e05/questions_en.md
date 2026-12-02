# Kaprekar & Pivots

## Question 1 (33 points): Kaprekar's routine

**Kaprekar's routine** is applied to a four-digit number as follows:
- Arrange its four digits in descending order to get the largest possible number, `big`.
- Arrange the same digits in ascending order to get the smallest possible number, `small`.
- Replace the number with `big - small`.

A number with fewer than four digits is padded with leading zeros so that it has exactly four digits (for example, `999` is treated as `0999`). Kaprekar showed that, as long as the four digits are not all equal, repeating this step always reaches the number **6174** after at most 7 steps (and 6174 stays 6174, since `7641 - 1467 = 6174`).

For example, starting from `3524`:
- `5432 - 2345 = 3087`
- `8730 - 0378 = 8352`
- `8532 - 2358 = 6174`

so 3 steps are needed.

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives a number `n` and returns the number of steps needed to reach `6174` starting from `n` (`0` if `n` is already `6174`).

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `1 <= n <= 9999` and that the four digits of `n` (after padding with leading zeros) are not all equal.
- Leading zeros matter: `small` may start with zeros (`0378` is `378`), and a result such as `999` must be treated as `0999` in the next step.

### Example 1

Input:
```
3524
```
Output:
```
3
```
3524 → 3087 → 8352 → 6174.

### Example 2

Input:
```
6174
```
Output:
```
0
```
We are already at 6174, so no step is needed.

### Example 3

Input:
```
2111
```
Output:
```
5
```
2111 → 0999 → 8991 → 8082 → 8532 → 6174. Note that 2111 - 1112 = 999 is treated as 0999, giving 9990 - 0999 = 8991.


## Question 2 (33 points): Exactly twice

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` English letters and returns the number of **distinct** letters that appear in the array **exactly twice**.

The uppercase and the lowercase forms of a letter are considered **the same letter**: `'b'` and `'B'` are both occurrences of the letter B.

For example, in the array `{'a', 'B', 'c', 'b', 'A', 'a', 'd', 'C'}`:
- the letter A appears 3 times (`'a'`, `'A'`, `'a'`);
- the letter B appears exactly twice (`'B'`, `'b'`);
- the letter C appears exactly twice (`'c'`, `'C'`);
- the letter D appears once;

so the function returns `2`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only English letters (`'a'`–`'z'` and `'A'`–`'Z'`) and `1 <= n <= 1000`.
- You do not need to know the ASCII values of the letters; expressions such as `c - 'a'` and `c - 'A'` are enough.

### Example 1

Input:
```
8
a B c b A a d C
```
Output:
```
2
```
B and C appear exactly twice; A appears 3 times and D once.

### Example 2

Input:
```
6
x y z x y z
```
Output:
```
3
```
Each of x, y and z appears exactly twice.

### Example 3

Input:
```
5
q Q q Q q
```
Output:
```
0
```
The letter Q appears 5 times, not exactly twice.


## Question 3 (34 points): Equilibrium index

An index `i` of an array is called an **equilibrium index** if the sum of the elements *strictly to its left* equals the sum of the elements *strictly to its right*: `arr[0] + ... + arr[i-1] == arr[i+1] + ... + arr[n-1]`. The element `arr[i]` itself belongs to neither side, and an empty side has sum `0` (so `i = 0` is an equilibrium index when all the other elements sum to `0`).

For example, in the array `{-7, 1, 5, 2, -4, 3, 0}`:
- index 3 is an equilibrium index: `-7 + 1 + 5 = -4 + 3 + 0 = -1`;
- index 6 is an equilibrium index too: `-7 + 1 + 5 + 2 - 4 + 3 = 0`, and its right side is empty.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns its **smallest** equilibrium index, or `-1` if it has none.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- Required complexity: `O(n)` time. Recomputing both sums for every index (`O(n^2)`) will not receive full points.
- Be careful: the sums may not fit in an `int`.

### Example 1

Input:
```
7
-7 1 5 2 -4 3 0
```
Output:
```
3
```
Indices 3 and 6 are equilibrium indices; the smallest is 3.

### Example 2

Input:
```
3
1 2 3
```
Output:
```
-1
```
Left/right sums: index 0: 0 vs 5, index 1: 1 vs 3, index 2: 3 vs 0.

### Example 3

Input:
```
1
42
```
Output:
```
0
```
Both sides of index 0 are empty, so both sums are 0.
