# Balance & Mirrors

## Question 1 (33 points): Balanced numbers

A non-negative integer is called **balanced** if the sum of the digits in its *left half* equals the sum of the digits in its *right half*. When the number of digits is odd, the middle digit belongs to neither half and is ignored. A number with a single digit is balanced (both of its halves are empty).

For example:
- `2341` is balanced: `2 + 3 = 4 + 1`.
- `52934` is balanced: `5 + 2 = 3 + 4` (the middle digit `9` is ignored).
- `1240` is not balanced: `1 + 2 = 3` but `4 + 0 = 4`.

Implement a function with the signature:

```c
bool midterm_quiz_q1(int n);
```

The function receives a non-negative integer `n` and returns `true` if `n` is balanced and `false` otherwise.

**Notes:**
- You are given a program that reads a number `t` and then `t` integers, calls the function on each of them and prints the results separated by spaces (`1` for `true`, `0` for `false`).
- You may assume `0 <= n <= 2,147,483,647` (any non-negative `int`).
- Leading zeros are not part of the number.

### Example 1

Input:
```
3
2341 52934 1240
```
Output:
```
1 1 0
```
2+3 = 4+1; 5+2 = 3+4 (the middle 9 is ignored); 1+2 = 3 but 4+0 = 4.

### Example 2

Input:
```
4
7 10 11 909
```
Output:
```
1 0 1 1
```
7 has a single digit. 10: 1 is not 0. 11: 1 = 1. 909: 9 = 9 and the middle 0 is ignored.

### Example 3

Input:
```
2
1000000001 2147483647
```
Output:
```
1 0
```
1+0+0+0+0 = 0+0+0+0+1; 2+1+4+7+4 = 18 but 8+3+6+4+7 = 28.


## Question 2 (33 points): Palindrome anagram

A **palindrome** is a sequence of letters that reads the same from left to right and from right to left, for example `racecar` or `abba`.

Implement a function with the signature:

```c
bool midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns `true` if it is possible to **rearrange** (reorder) all of its letters so that they form a palindrome, and `false` otherwise. Every letter of the array must be used exactly once.

For example, the letters `{'c', 'a', 'r', 'a', 'c', 'e', 'r'}` can be rearranged into `racecar`, so the answer is `true`. The letters `{'a', 'b', 'c', 'a'}` cannot be rearranged into any palindrome, so the answer is `false`.

**Notes:**
- You are given a program that reads a number `t` and then `t` arrays (for each array: its length and then its letters), calls the function on each array and prints the results separated by spaces (`1` for `true`, `0` for `false`).
- You may assume each array contains only lowercase English letters and `1 <= n <= 1000`.
- You do not need to build the palindrome, only to decide whether one exists.
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
2
7
c a r a c e r
4
a b c a
```
Output:
```
1 0
```
racecar is a palindrome. In abca both b and c appear once, and only one letter can sit in the middle.

### Example 2

Input:
```
3
1
z
6
a a a b b b
5
b a b a c
```
Output:
```
1 0 1
```
A single letter is a palindrome. a and b both appear 3 times, so neither can be fully paired. babac can be rearranged into abcba.

### Example 3

Input:
```
2
2
a b
4
d d d d
```
Output:
```
0 1
```
ab and ba are not palindromes; dddd is.


## Question 3 (34 points): Leaders

An element of an array is called a **leader** if it is *strictly greater* than every element that appears to its right. The last element of the array is always a leader (there is nothing to its right).

For example, in the array `{16, 17, 4, 3, 5, 2}` the leaders are `17`, `5` and `2`:
- `17` is greater than `4`, `3`, `5` and `2`.
- `16` is not a leader, because `17` appears to its right.
- `4` and `3` are not leaders, because `5` appears to their right.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the number of leaders in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- Required complexity: `O(n)` time. A solution that compares every element with all the elements to its right (`O(n^2)`) will not receive full points.
- An element that is only *equal* to the largest element on its right is **not** a leader.

### Example 1

Input:
```
6
16 17 4 3 5 2
```
Output:
```
3
```
The leaders are 17, 5 and 2.

### Example 2

Input:
```
5
1 2 3 4 5
```
Output:
```
1
```
Only the last element; every other element has a larger element to its right.

### Example 3

Input:
```
6
9 7 7 3 3 1
```
Output:
```
4
```
The leaders are 9, the second 7, the second 3 and 1. The first 7 and the first 3 are not leaders: an equal element appears to their right.
