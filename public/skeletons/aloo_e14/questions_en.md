# Zigzags & Binary Search

## Question 1 (33 points): Parity zigzag

The digits of a number **alternate in parity** if every two neighbouring digits have different parity — one of them is even and the other is odd. For example, the digits of `3816` alternate (odd, even, odd, even), and so do the digits of `290` (even, odd, even). A number with a single digit always alternates.

Implement a function with the signature:

```c
int midterm_quiz_q1(long long n);
```

The function receives a non-negative integer `n`.

- If the digits of `n` alternate in parity, the function returns `0`.
- Otherwise, it returns the **position of the first digit, from the left, that has the same parity as the digit right before it** (to its left). Positions are counted from the left, starting at 1.

For example, for `12245` the function returns `3`: the third digit, `2`, is even like the digit `2` before it.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^18`.
- Leading zeros are not part of the number. Note that `0` is an even digit.

### Example 1

Input:
```
3816
```
Output:
```
0
```
Odd, even, odd, even: the digits alternate.

### Example 2

Input:
```
12245
```
Output:
```
3
```
The digits at positions 3 and 4 both break the pattern; the first of them is at position 3.

### Example 3

Input:
```
1000000000000000000
```
Output:
```
3
```
1 then 0 is fine, but the second 0 (position 3) is even like the 0 before it.


## Question 2 (33 points): Longest word

An array of characters contains **words** made of lowercase English letters, separated by the character `'_'`. Between two words there may be **one or more** `'_'` characters, and the array may also begin or end with `'_'` characters. A **word** is a maximal sequence of consecutive letters.

For example, the array `{'_', '_', 'a', 'b', '_', '_', '_', 'c', 'd', 'e', '_'}` contains the words `ab` and `cde`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` characters and returns the length of the **longest word** in it. If the array contains no words at all, the function returns `0`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and that every element is either `'_'` or a lowercase English letter.

### Example 1

Input:
```
11
h i _ _ c _ w o r l d
```
Output:
```
5
```
The words are hi, c and world; the longest one, world, is at the very end of the array.

### Example 2

Input:
```
11
_ _ a b _ _ _ c d e _
```
Output:
```
3
```
The words are ab and cde.

### Example 3

Input:
```
3
_ _ _
```
Output:
```
0
```
There are no words.


## Question 3 (34 points): Counting in a sorted array

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n, int x);
```

The function receives an array of `n` integers sorted in **non-decreasing** order (equal values may repeat) and an integer `x`, and returns the **number of times `x` appears** in the array. If `x` does not appear, the function returns `0`.

For example, for the array `{1, 2, 2, 2, 5, 7, 7}`: `x = 2` appears 3 times, `x = 7` appears twice and `x = 4` does not appear at all.

**Notes:**
- You are given a program that reads the length of the array, its elements and then `x`, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000`, that the array is sorted in non-decreasing order, and that `-1,000,000,000 <= arr[i], x <= 1,000,000,000`.
- **Requirement:** the running time must be `O(log n)`. A solution that scans the array, or that finds one copy of `x` and then walks over all of its copies, takes `O(n)` in the worst case and is not accepted.

### Example 1

Input:
```
7
1 2 2 2 5 7 7
2
```
Output:
```
3
```
The copies of 2 are at indices 1, 2 and 3.

### Example 2

Input:
```
7
1 2 2 2 5 7 7
7
```
Output:
```
2
```
The two copies of 7 are the last two elements.

### Example 3

Input:
```
7
1 2 2 2 5 7 7
4
```
Output:
```
0
```
4 is not in the array (its place would be between 2 and 5).
