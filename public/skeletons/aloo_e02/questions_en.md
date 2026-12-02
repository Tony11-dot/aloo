# Valleys & Windows

## Question 1 (33 points): Most frequent digit

The **most frequent digit** of a number is the digit that appears in it the largest number of times. If several digits share that largest number of appearances, the most frequent digit is the **largest** of them.

For example, in `1223334` the digit `3` appears three times, more than any other digit, so it is the most frequent digit. In `5115` the digits `1` and `5` both appear twice, so the most frequent digit is `5`.

Implement a function with the signature:

```c
int midterm_quiz_q1(long long n);
```

The function receives a non-negative integer `n` and returns its most frequent digit.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^18`.
- Leading zeros are not part of the number. The number `0` consists of a single digit, `0`.

### Example 1

Input:
```
1223334
```
Output:
```
3
```
3 appears three times, more than any other digit.

### Example 2

Input:
```
5115
```
Output:
```
5
```
1 and 5 both appear twice; on a tie the larger digit wins.

### Example 3

Input:
```
9080706
```
Output:
```
0
```
0 appears three times; each of 6, 7, 8 and 9 appears once.


## Question 2 (33 points): Valleys

A **block** in an array of letters is a maximal sequence of consecutive equal letters. For example, the array `{'d', 'a', 'c', 'c', 'b', 'b', 'e', 'a'}` is made of the blocks `d`, `a`, `cc`, `bb`, `e`, `a`.

A block is called a **valley** if there is a letter right before it *and* a letter right after it, and both of these letters are *strictly larger* (come later in the alphabet) than the letter of the block.

In the array above:
- `a` (index 1) is a valley: `'d'` before it and `'c'` after it are both larger than `'a'`.
- `cc` (indices 2–3) is not a valley: the letter after it, `'b'`, is smaller.
- `bb` (indices 4–5) is a valley: `'c'` before it and `'e'` after it are both larger than `'b'`.
- `d` and the last `a` are not valleys: there is no letter before `d` and no letter after the last `a`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the number of valleys in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only lowercase English letters and `1 <= n <= 1000`.
- A valley is counted once, no matter how many letters its block contains.
- You do not need to know the ASCII values of the letters: letters can be compared directly with `<` and `>`.

### Example 1

Input:
```
8
d a c c b b e a
```
Output:
```
2
```
The blocks are d, a, cc, bb, e, a; only a (index 1) and bb are valleys.

### Example 2

Input:
```
5
a b c d e
```
Output:
```
0
```
The letters only increase, so the letter before every block is smaller than it (or missing).

### Example 3

Input:
```
10
z a z a z z b b b z
```
Output:
```
3
```
The blocks a, a and bbb are valleys; the long block bbb is counted once.


## Question 3 (34 points): Longest window within budget

We are given an array of **positive** integers and a number `k`, and we look for the longest *contiguous* subarray `arr[i], arr[i+1], ..., arr[j]` whose sum is **at most** `k`.

For example, for the array `{3, 1, 2, 1, 4, 1}` and `k = 5`, the subarray `{1, 2, 1}` (indices 1–3) has sum `4 <= 5` and length 3, while every subarray of length 4 has a sum larger than 5. So the answer is 3.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n, int k);
```

The function receives an array of `n` positive integers and an integer `k`, and returns the length of the longest contiguous subarray whose sum is less than or equal to `k`. If there is no such subarray (every element is larger than `k`), the function returns `0`.

**Notes:**
- You are given a program that reads the length of the array, its elements and then `k`, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000`, `1 <= arr[i] <= 10,000` and `1 <= k <= 1,000,000,000`.
- Required complexity: `O(n)` time and `O(1)` extra memory. A solution that checks every subarray (`O(n^2)` or worse) will not receive full points.
- Hint: all the elements are positive, so extending a subarray increases its sum and shrinking it decreases its sum.

### Example 1

Input:
```
6
3 1 2 1 4 1
5
```
Output:
```
3
```
{1, 2, 1} has sum 4; every window of length 4 sums to 7 or 8.

### Example 2

Input:
```
4
7 8 9 10
6
```
Output:
```
0
```
Every element alone is already larger than 6.

### Example 3

Input:
```
5
2 2 2 2 2
10
```
Output:
```
5
```
The whole array sums to exactly 10, which is allowed.
