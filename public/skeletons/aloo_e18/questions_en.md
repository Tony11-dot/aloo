# Rules and Gaps

## Question 1 (33 points): Distinct-digit numbers

A non-negative integer has **distinct digits** if no digit appears in it more than once. For example, `9`, `102` and `98765` have distinct digits, while `11` and `1231` do not.

Implement a function with the signature:

```c
int midterm_quiz_q1(int a, int b);
```

The function receives two integers `a <= b` and returns how many integers `x` with `a <= x <= b` have distinct digits.

**Notes:**
- You are given a program that reads two integers `a` and `b` from the user (in this order), calls the function and prints the value it returns.
- You may assume `0 <= a <= b <= 1,000,000,000` and `b - a <= 1,000,000`.
- The number `0` consists of a single digit, so its digits are distinct. Leading zeros are not part of a number.
- Checking every number of the range separately is fine.

### Example 1

Input:
```
1 20
```
Output:
```
19
```
Every number from 1 to 20 except 11.

### Example 2

Input:
```
100 120
```
Output:
```
9
```
The numbers 102, 103, ..., 109 and 120. Each of 110, ..., 119 contains the digit 1 twice, and 100, 101 repeat a digit too.

### Example 3

Input:
```
0 0
```
Output:
```
1
```
The single digit 0 is distinct.


## Question 2 (33 points): Password rules

A website checks every new password against five rules:

- **Rule 1:** the length of the password is between `6` and `20` (inclusive).
- **Rule 2:** it contains at least one uppercase English letter (`'A'`–`'Z'`).
- **Rule 3:** it contains at least one lowercase English letter (`'a'`–`'z'`).
- **Rule 4:** it contains at least one digit (`'0'`–`'9'`).
- **Rule 5:** no character appears **3 or more times in a row** (twice in a row is fine).

Other printable characters such as `!`, `#` or `_` may also appear in a password; they do not help with rules 2–4, but they count towards the length and are subject to rule 5.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives a password given as an array of `n` characters and returns the **number of rules the password violates** (`0` means the password is accepted).

For example, the password `aaa1!` violates rule 1 (too short), rule 2 (no uppercase letter) and rule 5 (`'a'` three times in a row), so the function returns `3`.

**Notes:**
- You are given a program that reads the length of the array and its characters, calls the function and prints the value it returns.
- You may assume `1 <= n <= 40` and that every character is a printable ASCII character other than a space.
- Rule 5 counts as a single violation, no matter how many long runs the password contains.
- You do not need to know the ASCII values of the characters.

### Example 1

Input:
```
5
a a a 1 !
```
Output:
```
3
```
Rules 1, 2 and 5 are violated.

### Example 2

Input:
```
8
P a s s w 0 r d
```
Output:
```
0
```
Length 8, the uppercase `P`, lowercase letters and the digit `0`; `ss` is only twice in a row.

### Example 3

Input:
```
6
# # # # # #
```
Output:
```
4
```
The length is fine, but there is no uppercase letter, no lowercase letter and no digit, and `#` appears six times in a row.


## Question 3 (34 points): Smallest missing positive

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the **smallest positive integer** (`1, 2, 3, ...`) that does **not** appear in the array.

The values in the array are arbitrary: they may be negative, zero or very large, and they may repeat. For example, for `arr = {3, 4, -1, 1}` the answer is `2`, and for `arr = {7, 8, 9}` the answer is `1`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- Required complexity: `O(n)` time and `O(1)` extra memory (no additional arrays and no `malloc`). The function is allowed to change the contents of `arr`.
- In the real exam an `O(n²)` solution would receive partial credit; the tests here only check that the answer is correct.
- Observe that the answer is always between `1` and `n + 1`.

### Example 1

Input:
```
4
3 4 -1 1
```
Output:
```
2
```
1, 3 and 4 appear, but 2 does not.

### Example 2

Input:
```
3
7 8 9
```
Output:
```
1
```
Already 1 is missing.

### Example 3

Input:
```
5
2 1 5 3 4
```
Output:
```
6
```
All of 1, ..., 5 appear, so the answer is n + 1 = 6.
