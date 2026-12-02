# Peaks & Blocks

## Question 1 (33 points): Peak digits

A digit of a number is called a **peak digit** if it is *strictly greater* than both of its neighbours (the digit to its left and the digit to its right).
The first and the last digit of a number can never be peak digits, because each of them has only one neighbour.

Implement a function with the signature:

```c
int midterm_quiz_q1(long long n);
```

The function receives a non-negative integer `n` and returns the number of peak digits in `n`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 10^18`.
- Leading zeros are not part of the number.

### Example 1

Input:
```
1527381
```
Output:
```
3
```
The digits 5, 7 and 8 are each larger than both neighbours.

### Example 2

Input:
```
12345
```
Output:
```
0
```
Every digit is smaller than its right neighbour.

### Example 3

Input:
```
9
```
Output:
```
0
```
A single digit has no neighbours.


## Question 2 (33 points): Single-block letters

We say that a letter **forms a single block** in an array if it appears in the array at least once, and all of its occurrences are consecutive (no other letter appears between two occurrences of it).

For example, in the array `{'a', 'a', 'b', 'c', 'b', 'd', 'd'}`:
- `'a'` forms a single block (indices 0–1).
- `'b'` does **not** — `'c'` appears between its occurrences.
- `'c'` forms a single block (index 4 alone).
- `'d'` forms a single block (indices 5–6).

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the number of **distinct** letters that form a single block.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only lowercase English letters and `n >= 1`.
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
7
a a b c b d d
```
Output:
```
3
```
'a', 'c' and 'd' form single blocks; 'b' is split by 'c'.

### Example 2

Input:
```
5
z z z z z
```
Output:
```
1
```
One letter, one block.

### Example 3

Input:
```
6
a b a b a b
```
Output:
```
0
```
Both letters are split.


## Question 3 (34 points): Above-average windows

A **window of length k** in an array is a sequence of `k` consecutive elements `arr[i], arr[i+1], ..., arr[i+k-1]`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n, int k);
```

The function receives an array of `n` integers and an integer `k`, and returns the number of windows of length `k` whose average is **greater than or equal to** the average of the entire array.

**Notes:**
- You are given a program that reads the length of the array, its elements and then `k`, calls the function and prints the value it returns.
- You may assume `1 <= k <= n <= 2000` and `-1,000,000 <= arr[i] <= 1,000,000`.
- Aim for a solution that runs in `O(n)` time.
- Be careful: the averages are not necessarily whole numbers, and sums can be large.

### Example 1

Input:
```
6
1 2 3 4 5 6
2
```
Output:
```
3
```
The array average is 3.5. Window averages: 1.5, 2.5, 3.5, 4.5, 5.5 — three of them are >= 3.5.

### Example 2

Input:
```
4
5 5 5 5
3
```
Output:
```
2
```
Every window equals the overall average.

### Example 3

Input:
```
5
-3 7 -1 0 2
5
```
Output:
```
1
```
The only window is the whole array.
