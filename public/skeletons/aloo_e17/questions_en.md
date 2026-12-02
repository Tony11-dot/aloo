# Sorted Without Sorting

## Question 1 (33 points): Largest rearrangement

The **largest rearrangement** of a non-negative integer `n` is the largest number that can be written using exactly the digits of `n` (each digit is used as many times as it appears in `n`). Equivalently, it is the number obtained by writing the digits of `n` in descending order.

For example, the largest rearrangement of `2026` is `6220`, and the largest rearrangement of `1020` is `2100`.

Implement a function with the signature:

```c
long long midterm_quiz_q1(long long n);
```

The function receives a non-negative integer `n` and returns its largest rearrangement.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^17`.
- Required complexity: `O(d)` time and `O(1)` extra memory, where `d` is the number of digits of `n`. A solution that sorts the digits by comparing them (for example bubble sort) does not meet the requirement.
- The zeros of `n` are digits like any other: they move to the end of the result.

### Example 1

Input:
```
2026
```
Output:
```
6220
```
The digits 2, 0, 2, 6 written in descending order are 6, 2, 2, 0.

### Example 2

Input:
```
1020
```
Output:
```
2100
```
Both zeros move to the end.

### Example 3

Input:
```
7
```
Output:
```
7
```
A single digit is its own largest rearrangement.


## Question 2 (33 points): Longest unique block

A **block** of an array is a sequence of one or more consecutive elements `arr[i], arr[i+1], ..., arr[j]`. A block is called **unique** if no letter appears in it more than once.

For example, in the array `{'a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'}` the block `{'b', 'c', 'a'}` (indices 1–3) is unique, while the block `{'a', 'b', 'c', 'a'}` (indices 0–3) is not, since `'a'` appears in it twice.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the length of the longest unique block in the array.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only lowercase English letters and `1 <= n <= 100,000`.
- Required complexity: `O(n)` time. A solution that checks every block separately (`O(n²)` or worse) does not meet the requirement.
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
8
a b c a b c b b
```
Output:
```
3
```
No unique block is longer than 3; for example `abc` (indices 0–2) is unique.

### Example 2

Input:
```
7
t m m z u x t
```
Output:
```
5
```
The block `mzuxt` (indices 2–6) is unique: the first `t` (index 0) is already outside the block when the second `t` is reached.

### Example 3

Input:
```
4
q q q q
```
Output:
```
1
```
Every block of length 2 or more repeats `q`.


## Question 3 (34 points): Pairs with sum k

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n, int k);
```

The function receives an array of `n` integers sorted in **non-decreasing** order (`arr[0] <= arr[1] <= ... <= arr[n-1]`) and an integer `k`. It returns the number of pairs of indices `(i, j)` with `i < j` such that `arr[i] + arr[j] == k`.

Pairs are counted by **indices**, so equal values are counted separately. For example, for `arr = {1, 1, 2, 3, 3, 3}` and `k = 4` the answer is `6`: each of the two `1`s pairs with each of the three `3`s (`2 * 3 = 6` pairs), while the single `2` cannot pair with itself. For the same array and `k = 6` the answer is `3`: any two of the three `3`s.

**Notes:**
- You are given a program that reads the length of the array, its elements and then `k`, calls the function and prints the value it returns.
- You may assume `1 <= n <= 10,000`, that the array is sorted in non-decreasing order, `-1,000,000 <= arr[i] <= 1,000,000` and `-2,000,000 <= k <= 2,000,000`.
- Required complexity: `O(n)` time and `O(1)` extra memory. A solution that checks all the pairs (`O(n²)`) does not meet the requirement.
- Pay attention to blocks of equal values, including the case `arr[i] == arr[j]`.

### Example 1

Input:
```
6
1 1 2 3 3 3
4
```
Output:
```
6
```
Each of the two 1s pairs with each of the three 3s; 2 + 2 is not a pair, since there is only one 2.

### Example 2

Input:
```
6
1 1 2 3 3 3
6
```
Output:
```
3
```
The pairs of indices (3, 4), (3, 5) and (4, 5): any two of the three 3s.

### Example 3

Input:
```
5
-2 0 1 3 5
3
```
Output:
```
2
```
-2 + 5 = 3 and 0 + 3 = 3.
