# Shekels & Bits

## Question 1 (33 points): Exact change

Israeli money comes in the following denominations (in shekels):

- notes: `200`, `100`, `50`, `20`
- coins: `10`, `5`, `2`, `1`, `0.5` (50 agorot) and `0.1` (10 agorot)

Implement a function with the signature:

```c
int midterm_quiz_q1(double amount);
```

The function receives an amount of money in shekels and returns the **minimum total number of notes and coins** needed to pay exactly that amount.

For example, `388.8` shekels need 12 items: `200 + 100 + 50 + 20 + 10 + 5 + 2 + 1 + 0.5 + 0.1 + 0.1 + 0.1`.

**Notes:**
- You are given a program that reads a real number from the user (with `%lf`), calls the function and prints the value it returns.
- You may assume `0 <= amount <= 10000`, that `amount` is written with at most two digits after the decimal point, and that it is a multiple of `0.1` (for example `12.3`, `12.30` or `12`).
- You may use the fact that for these denominations the minimum is always reached by repeatedly taking the largest denomination that does not exceed the remaining amount.
- Be careful: a `double` does not store most decimal fractions exactly — `0.1`, for example, cannot be represented exactly.

### Example 1

Input:
```
388.8
```
Output:
```
12
```
One of each denomination from 200 down to 0.5, plus three 0.1 coins.

### Example 2

Input:
```
2.3
```
Output:
```
4
```
One 2-shekel coin and three 0.1 coins: 2 + 0.1 + 0.1 + 0.1.

### Example 3

Input:
```
10000
```
Output:
```
50
```
Fifty 200-shekel notes.


## Question 2 (33 points): Alternating bits

An array of the characters `'0'` and `'1'` is **alternating** if no two neighbouring elements are equal, for example `{'0', '1', '0', '1'}` or `{'1', '0', '1'}`. An array with a single element is alternating.

A **flip** changes one element of the array from `'0'` to `'1'` or from `'1'` to `'0'`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` characters, each `'0'` or `'1'`, and returns the **minimum number of flips** needed to make the array alternating.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and that every element is `'0'` or `'1'`.
- Any element may be flipped — including the first one.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
7
0 1 1 0 1 0 1
```
Output:
```
2
```
Flip the first two elements to get 1 0 1 0 1 0 1. Keeping the first 0 would cost 5 flips.

### Example 2

Input:
```
3
0 0 0
```
Output:
```
1
```
Flip the middle element: 0 1 0.

### Example 3

Input:
```
4
0 1 0 1
```
Output:
```
0
```
The array is already alternating.


## Question 3 (34 points): Runner-up value

The **second largest distinct value** of an array is the largest value in it that is **strictly smaller** than the maximum of the array. Repeated copies of the maximum do not count as a second value.

For example, in `{4, 9, 2, 9, 7}` the maximum is 9 (appearing twice) and the second largest distinct value is 7.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns its second largest distinct value. If all the elements of the array are equal (so there is only one distinct value), the function returns that value.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- The elements may be negative, and the array is not sorted.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
5
4 9 2 9 7
```
Output:
```
7
```
The maximum, 9, appears twice; the largest value below it is 7.

### Example 2

Input:
```
4
-3 -8 -3 -5
```
Output:
```
-5
```
The maximum is -3; the next distinct value is -5.

### Example 3

Input:
```
3
5 5 5
```
Output:
```
5
```
All the elements are equal, so the function returns 5.
