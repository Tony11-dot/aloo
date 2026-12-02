# Hailstones and Sums

## Question 1 (33 points): Collatz steps

The **Collatz sequence** of a positive integer `n` starts at `n` and repeats the following step until the value becomes `1`:

- if the current value `x` is even, the next value is `x / 2`;
- if `x` is odd, the next value is `3 * x + 1`.

For example, starting from `6` we get `6, 3, 10, 5, 16, 8, 4, 2, 1`, which takes **8 steps**.

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives a positive integer `n` and returns the number of steps needed to get from `n` to `1`. (It is known that `1` is reached for every `n` in the range below.)

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1,000,000,000`.
- For `n = 1` no step is needed.
- Be careful: although `n` fits in an `int`, the values in the middle of the sequence might not.

### Example 1

Input:
```
6
```
Output:
```
8
```
6, 3, 10, 5, 16, 8, 4, 2, 1: eight steps.

### Example 2

Input:
```
1
```
Output:
```
0
```
We are already at 1.

### Example 3

Input:
```
27
```
Output:
```
111
```
The sequence of 27 climbs as high as 9232 before it finally reaches 1 after 111 steps.


## Question 2 (33 points): Evaluate the expression

An **expression** is written as an array of characters that alternates between single digits (`'0'`–`'9'`) and operators (`'+'`, `'-'` or `'*'`). It starts and ends with a digit. For example, the array `{'2', '+', '3', '*', '4', '-', '1'}` represents the expression `2+3*4-1`.

The value of an expression is computed with the usual order of operations: multiplications are performed before additions and subtractions, and otherwise the evaluation goes from left to right. In other words, an expression is a sum and difference of **terms**, where each term is a product of one or more digits. For example, `2+3*4-1 = 2 + 12 - 1 = 13`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` characters representing a valid expression and returns its value.

**Notes:**
- You are given a program that reads the length of the array and its characters, calls the function and prints the value it returns.
- You may assume that the expression is valid as described above (so `n` is odd), that `1 <= n <= 99`, and that all the values that occur while evaluating it from left to right (products and partial sums) are between `-1,000,000,000` and `1,000,000,000`.
- There are no parentheses, no spaces and no unary minus (an expression never starts with `'-'`).
- Required complexity: a single pass over the array (`O(n)` time) without additional arrays.

### Example 1

Input:
```
7
2 + 3 * 4 - 1
```
Output:
```
13
```
`3*4` is computed first: 2 + 12 - 1 = 13.

### Example 2

Input:
```
9
9 - 2 * 3 * 4 + 1
```
Output:
```
-14
```
The whole term `2*3*4` = 24 is subtracted: 9 - 24 + 1 = -14.

### Example 3

Input:
```
1
7
```
Output:
```
7
```
A single digit is also an expression.


## Question 3 (34 points): Maximum subarray sum

A **subarray** of an array is a sequence of one or more consecutive elements `arr[i], arr[i+1], ..., arr[j]` (where `0 <= i <= j < n`). Its sum is the sum of these elements.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the **maximum sum of a subarray** of it.

For example, for `arr = {-2, 1, -3, 4, -1, 2, 1, -5, 4}` the answer is `6`, obtained by the subarray `{4, -1, 2, 1}`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and `-10,000 <= arr[i] <= 10,000`.
- A subarray must contain **at least one** element, so when all the elements are negative the answer is negative.
- Required complexity: `O(n)` time and `O(1)` extra memory. A solution that computes the sum of every subarray (`O(n²)` or `O(n³)`) does not meet the requirement.

### Example 1

Input:
```
9
-2 1 -3 4 -1 2 1 -5 4
```
Output:
```
6
```
The subarray {4, -1, 2, 1} sums to 6; no subarray does better.

### Example 2

Input:
```
4
-8 -3 -6 -2
```
Output:
```
-2
```
All elements are negative: the best subarray is the single element -2.

### Example 3

Input:
```
5
5 -9 6 -2 3
```
Output:
```
7
```
{6, -2, 3} sums to 7: keeping -2 pays off because 3 follows it.
