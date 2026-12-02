# Divisors & Disorder

## Question 1 (33 points): Dividing digits

A digit `d` of a positive integer `n` is called a **dividing digit** if `d != 0` and `n` is divisible by `d` (that is, `n % d == 0`).

For example, all four digits of `1236` are dividing digits: `1236` is divisible by `1`, `2`, `3` and `6`.

Implement a function with the signature:

```c
int midterm_quiz_q1(long long n);
```

The function receives a positive integer `n` and returns the number of dividing digits of `n`. A digit that appears several times is counted **once for every occurrence**.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `1 <= n <= 10^18`.
- The digit `0` is never a dividing digit.

### Example 1

Input:
```
1236
```
Output:
```
4
```
1236 is divisible by 1, 2, 3 and 6.

### Example 2

Input:
```
4422
```
Output:
```
2
```
4422 is even, so both 2s count; 4422 / 4 = 1105.5, so the two 4s do not.

### Example 3

Input:
```
2023
```
Output:
```
0
```
2023 is odd and its digit sum 7 is not divisible by 3; the 0 never counts.


## Question 2 (33 points): Trapped vowels

The **vowels** are the letters `'a'`, `'e'`, `'i'`, `'o'` and `'u'`; every other letter (including `'y'`) is a **consonant**.

A vowel at index `i` of an array is **trapped** if both of its neighbours, `arr[i - 1]` and `arr[i + 1]`, are consonants. The first and the last letters of the array are never trapped, because each of them has only one neighbour.

For example, in `{'b', 'a', 'n', 'a', 'n', 'a'}` the vowels at indices `1` and `3` are trapped, and the vowel at index `5` is not (it is the last letter).

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the number of trapped vowels in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1000` and that the array contains only lowercase English letters.
- Make sure you never access the array outside its bounds.

### Example 1

Input:
```
11
p r o g r a m m i n g
```
Output:
```
3
```
'o' (between 'r' and 'g'), 'a' (between 'r' and 'm') and 'i' (between 'm' and 'n') are trapped.

### Example 2

Input:
```
7
a b e e c o d
```
Output:
```
1
```
Only 'o' is trapped. The first 'a' is at the edge, and each 'e' has another 'e' as a neighbour.

### Example 3

Input:
```
5
k a y a k
```
Output:
```
2
```
'y' is a consonant, so both 'a's are trapped.


## Question 3 (34 points): Counting inversions

An **inversion** in an array is a pair of indices `(i, j)` such that `i < j` and `arr[i] > arr[j]` — a pair of elements that appear in the "wrong" order. A sorted array has no inversions at all.

For example, the array `{3, 1, 2}` has two inversions: `(0, 1)` because `3 > 1`, and `(0, 2)` because `3 > 2`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the number of inversions in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000`. The elements can be **any** values of type `int` (positive, negative or zero), and they are not necessarily distinct.
- A solution in `O(n^2)` time is acceptable.
- Equal elements do not form an inversion.

### Example 1

Input:
```
3
3 1 2
```
Output:
```
2
```
The inversions are (0, 1) and (0, 2).

### Example 2

Input:
```
5
5 4 3 2 1
```
Output:
```
10
```
The array is sorted in reverse, so every one of the 5 * 4 / 2 = 10 pairs is an inversion.

### Example 3

Input:
```
4
2 2 1 2
```
Output:
```
2
```
Only (0, 2) and (1, 2): equal elements are not an inversion.
