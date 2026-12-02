# Runs & Rotations

## Question 1 (33 points): Longest digit run

A **run** in a number is a maximal sequence of consecutive equal digits.
For example, the number `1222033` consists of the runs `1`, `222`, `0` and `33`, whose lengths are 1, 3, 1 and 2.

Implement a function with the signature:

```c
int midterm_quiz_q1(long long n);
```

The function receives a non-negative integer `n` and returns the length of the **longest** run of equal consecutive digits in `n`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^18`.
- Leading zeros are not part of the number. The number `0` has a single digit.

### Example 1

Input:
```
1222033
```
Output:
```
3
```
The runs are 1, 222, 0 and 33; the longest one is 222.

### Example 2

Input:
```
1000000000000000000
```
Output:
```
18
```
The leading 1 is followed by a run of 18 zeros.

### Example 3

Input:
```
12345
```
Output:
```
1
```
No two neighbouring digits are equal, so every run has length 1.


## Question 2 (33 points): Alphabet steps

Three neighbouring elements `arr[i], arr[i+1], arr[i+2]` of a character array form an **alphabet step** if they are three consecutive letters of the English alphabet in increasing order, for example `abc`, `klm` or `xyz`.

- Letter case is ignored: `aBc` and `XyZ` are alphabet steps too.
- There is no wrap-around: `yza` is **not** an alphabet step.
- Steps may overlap: `abcd` contains two steps (`abc` and `bcd`).

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` English letters and returns the number of indices `i` (`0 <= i <= n-3`) such that `arr[i], arr[i+1], arr[i+2]` form an alphabet step.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and that every element is an English letter, either lowercase (`'a'`–`'z'`) or uppercase (`'A'`–`'Z'`).
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
8
k a B c D x y z
```
Output:
```
3
```
The steps start at indices 1 (aBc), 2 (BcD) and 5 (xyz).

### Example 2

Input:
```
4
y z a b
```
Output:
```
0
```
yza and zab would need a wrap-around from z back to a, which is not allowed.

### Example 3

Input:
```
5
E D C B A
```
Output:
```
0
```
The letters are consecutive, but in decreasing order.


## Question 3 (34 points): Rotate in place

**Rotating an array to the right by one position** moves every element one index forward, and the last element moves to index 0.
Rotating to the right by `k` positions means doing this `k` times. For example, rotating `{1, 2, 3, 4, 5}` to the right by 2 positions gives `{4, 5, 1, 2, 3}`.

Implement a function with the signature:

```c
void midterm_quiz_q3(int arr[], int n, int k);
```

The function receives an array of `n` integers and a non-negative integer `k`, and rotates the array **in place** to the right by `k` positions. The function returns nothing; the array itself must be changed.

**Notes:**
- You are given a program that reads the length of the array, its elements and then `k`, calls the function and prints the array after the call (elements separated by spaces).
- You may assume `1 <= n <= 2000`, `0 <= k <= 1,000,000,000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- `k` may be larger than `n`.
- **Requirement:** the extra memory must be `O(1)` — you may not allocate another array (not even a local one) — and the running time must be `O(n)`, independent of `k`.

### Example 1

Input:
```
5
1 2 3 4 5
2
```
Output:
```
4 5 1 2 3
```
The last two elements move to the front.

### Example 2

Input:
```
4
7 -3 0 12
6
```
Output:
```
0 12 7 -3
```
Rotating by 4 positions restores the original order, so rotating by 6 is the same as rotating by 2.

### Example 3

Input:
```
6
4 8 15 16 23 42
0
```
Output:
```
4 8 15 16 23 42
```
k = 0: the array does not change.
