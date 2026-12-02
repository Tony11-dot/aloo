# Digits & Anagrams

## Question 1 (33 points): Smallest rearrangement

A **rearrangement** of a number is a number written with exactly the same digits, each digit appearing the same number of times, possibly in a different order. A rearrangement may **not** start with the digit 0 (unless it is the number `0` itself).

For example, the rearrangements of `3021` include `3021`, `1023`, `2013` and `3210`, but `0123` is not a valid rearrangement.

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives a non-negative integer `n` and returns the **smallest** rearrangement of `n`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 2,147,483,647` (any non-negative `int`).
- Leading zeros are not part of the number.

### Example 1

Input:
```
3021
```
Output:
```
1023
```
The smallest non-zero digit, 1, goes first; the remaining digits 0, 2, 3 follow in increasing order.

### Example 2

Input:
```
7700
```
Output:
```
7007
```
Both zeros come right after the first 7.

### Example 3

Input:
```
987654321
```
Output:
```
123456789
```
No zeros: the digits are simply sorted in increasing order.


## Question 2 (33 points): Anagram distance

Two words are **anagrams** of each other if one can be obtained from the other by rearranging its letters — that is, every letter appears the **same number of times** in both words. For example, `listen` and `silent` are anagrams, while `aab` and `abb` are not.

The array `arr` contains two words of lowercase English letters separated by a single `'#'` character. For example:

```c
{'a', 'a', 'b', '#', 'a', 'b', 'b'}
```

We are allowed to **delete** letters from either of the two words (deleting every letter of a word leaves an empty word, and two empty words are anagrams).

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives the array and its length `n`, and returns the **minimum total number of letters** that must be deleted from the two words so that the remaining words are anagrams of each other. In particular, the function returns `0` exactly when the two words are already anagrams.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `3 <= n <= 2000`, that `arr` contains exactly one `'#'`, that each of the two words contains at least one letter, and that all other characters are lowercase English letters.
- The two words are not necessarily of the same length.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
13
l i s t e n # s i l e n t
```
Output:
```
0
```
The words are already anagrams: nothing has to be deleted.

### Example 2

Input:
```
7
a a b # a b b
```
Output:
```
2
```
Delete one 'a' from the first word and one 'b' from the second; both become ab.

### Example 3

Input:
```
7
a b c # x y z
```
Output:
```
6
```
The words have no letter in common, so every letter must be deleted.


## Question 3 (34 points): Zero-sum subarrays

A **subarray** of an array is a sequence of one or more **consecutive** elements `arr[i], arr[i+1], ..., arr[j]` where `0 <= i <= j <= n-1`. A single element is also a subarray, and so is the whole array.

For example, in the array `{2, -2, 3, 0, -3}` the subarrays whose sum is 0 are `{2, -2}`, `{0}`, `{3, 0, -3}` and `{2, -2, 3, 0, -3}`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the number of subarrays whose sum is **0**.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and `-1,000,000 <= arr[i] <= 1,000,000`.
- Two subarrays are different if they start or end at different indices, even when they contain the same values.
- **Requirement:** the running time must be `O(n^2)` (a solution that recomputes every sum from scratch, `O(n^3)`, is too slow).

### Example 1

Input:
```
5
2 -2 3 0 -3
```
Output:
```
4
```
{2, -2}, {0}, {3, 0, -3} and the whole array.

### Example 2

Input:
```
3
0 0 0
```
Output:
```
6
```
Every subarray sums to 0: three of length 1, two of length 2 and one of length 3.

### Example 3

Input:
```
3
1 2 3
```
Output:
```
0
```
All the elements are positive, so no sum is 0.
