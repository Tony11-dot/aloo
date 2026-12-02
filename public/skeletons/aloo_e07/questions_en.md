# Twins & Mountains

## Question 1 (33 points): Next digit-sum twin

The **digit sum** of a positive integer is the sum of its decimal digits. For example, the digit sum of `2024` is `2 + 0 + 2 + 4 = 8`.

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives a positive integer `n` and returns the **smallest** integer that is *strictly greater* than `n` and has the same digit sum as `n`.

For example, for `n = 2024` the function returns `2033`: the numbers `2025, ..., 2032` have digit sums `9, 10, 11, 12, 13, 5, 6, 7`, and `2033` is the first one whose digit sum is `8`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1,000,000`.
- Such a number always exists, and for the given bounds it fits in an `int`.

### Example 1

Input:
```
2024
```
Output:
```
2033
```
Digit sum 8. The numbers 2025..2032 have other digit sums; 2033 is the first with digit sum 8.

### Example 2

Input:
```
9
```
Output:
```
18
```
The numbers 10..17 have digit sums 1..8, and 18 has digit sum 9.

### Example 3

Input:
```
1000
```
Output:
```
10000
```
The only numbers with digit sum 1 are 1, 10, 100, ..., so the next one is 10000.


## Question 2 (33 points): Equal pairs

A pair of indices `(i, j)` in an array is an **equal pair** if `i < j` and `arr[i] == arr[j]`.

For example, in the array `{'a', 'b', 'a', 'c', 'a', 'b'}` the equal pairs are `(0, 2)`, `(0, 4)`, `(2, 4)` (the letter `'a'`) and `(1, 5)` (the letter `'b'`) — four pairs in total.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the number of equal pairs in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 10,000` and that the array contains only lowercase English letters.
- Your solution must run in `O(n)` time. A solution that checks every pair of indices runs in `O(n^2)` and will not receive full points.
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
6
a b a c a b
```
Output:
```
4
```
'a' appears 3 times and gives 3 pairs; 'b' appears twice and gives 1 pair.

### Example 2

Input:
```
4
z z z z
```
Output:
```
6
```
Every two of the four indices form an equal pair: 4 * 3 / 2 = 6.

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
All letters are different.


## Question 3 (34 points): Mountain array

An array is a **mountain** if it first *strictly increases* and then *strictly decreases*, and both parts are non-empty. Formally, there is an index `p` with `0 < p < n - 1`, called the **peak**, such that:

- `arr[0] < arr[1] < ... < arr[p]`, and
- `arr[p] > arr[p + 1] > ... > arr[n - 1]`.

For example, `{1, 4, 7, 3, 2}` is a mountain whose peak is at index `2`. The arrays `{1, 4, 4, 2}` (two equal neighbours), `{1, 2, 3}` (nothing decreases), `{5, 2}` (nothing increases) and `{3, 1, 2}` are not mountains.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers. If the array is a mountain, the function returns the index of its peak; otherwise it returns `-1`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1000` and `-1,000,000 <= arr[i] <= 1,000,000`.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
5
1 4 7 3 2
```
Output:
```
2
```
1 < 4 < 7 and then 7 > 3 > 2, so the peak is arr[2] = 7.

### Example 2

Input:
```
4
1 4 4 2
```
Output:
```
-1
```
arr[1] == arr[2]: a mountain must be strictly increasing and then strictly decreasing.

### Example 3

Input:
```
3
1 2 3
```
Output:
```
-1
```
The array only increases; the decreasing part is empty.
