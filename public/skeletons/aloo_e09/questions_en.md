# Happy Windows

## Question 1 (33 points): Happy numbers

Start from a positive integer and repeatedly **replace** it by the sum of the squares of its digits. If this process eventually reaches `1`, the original number is called **happy**.

For example, `19` is happy and reaching `1` takes 4 replacements:

- `1² + 9² = 82`
- `8² + 2² = 68`
- `6² + 8² = 100`
- `1² + 0² + 0² = 1`

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives a positive integer `n`. If `n` is happy, it returns the number of replacements needed until the number becomes `1` (in particular, it returns `0` for `n = 1`). If `n` is not happy, it returns `-1`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1,000,000,000`.
- **Hint:** it is known that when the process starts from a number that is *not* happy, it reaches the number `4` at some point (and from there it cycles forever: `4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4`).

### Example 1

Input:
```
19
```
Output:
```
4
```
19 → 82 → 68 → 100 → 1: four replacements.

### Example 2

Input:
```
7
```
Output:
```
5
```
7 → 49 → 97 → 130 → 10 → 1. Note that the process continues even from a single digit.

### Example 3

Input:
```
2
```
Output:
```
-1
```
2 → 4, and from 4 the process never reaches 1.


## Question 2 (33 points): Hidden numbers

An array contains digits (`'0'`–`'9'`) and lowercase English letters. A **number** in the array is a *maximal* run of consecutive digits — a run that cannot be extended to the left or to the right — read as a decimal number. A number may start with zeros: the run `'0', '0', '7'` is the number `7`.

For example, the array `{'a', '1', '2', 'b', '3', '0', '0', 'c', '7'}` contains the numbers `12`, `300` and `7`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives the array and its length `n`, and returns the **sum** of all the numbers in the array (`0` if there are none).

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1000`, that the array contains only digits and lowercase English letters, and that every run of digits has **at most 6** digits (so the sum fits in an `int`).
- You do not need to know the ASCII values of the characters.

### Example 1

Input:
```
9
a 1 2 b 3 0 0 c 7
```
Output:
```
319
```
12 + 300 + 7 = 319. The last number ends together with the array.

### Example 2

Input:
```
6
x 0 0 5 y 0
```
Output:
```
5
```
The numbers are 005 = 5 and 0.

### Example 3

Input:
```
3
c a t
```
Output:
```
0
```
There are no digits, so there are no numbers.


## Question 3 (34 points): Best window

A **window of length k** in an array is a sequence of `k` consecutive elements `arr[i], arr[i+1], ..., arr[i+k-1]`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n, int k);
```

The function receives an array of `n` integers and an integer `k`, and returns the **maximum sum** of a window of length `k` in the array.

For example, for `arr = {4, -1, 2, 7, -5, 3}` and `k = 3` the window sums are `5, 8, 4, 5`, so the function returns `8` (the window `{-1, 2, 7}`).

**Notes:**
- You are given a program that reads the length of the array, its elements and then `k`, calls the function and prints the value it returns.
- You may assume `1 <= k <= n <= 2000` and `-1,000,000 <= arr[i] <= 1,000,000` (so every window sum fits in an `int`).
- Your solution must run in `O(n)` time — independently of `k`. A solution that sums every window separately runs in `O(n*k)` and will not receive full points.
- The elements may be negative.

### Example 1

Input:
```
6
4 -1 2 7 -5 3
3
```
Output:
```
8
```
Window sums: 5, 8, 4, 5. The best window is {-1, 2, 7}.

### Example 2

Input:
```
4
-3 -8 -2 -9
2
```
Output:
```
-10
```
Window sums: -11, -10, -11. The answer can be negative.

### Example 3

Input:
```
5
1 2 3 4 5
5
```
Output:
```
15
```
With k = n there is a single window: the whole array.
