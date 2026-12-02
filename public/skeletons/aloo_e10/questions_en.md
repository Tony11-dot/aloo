# Bases & Ballots

## Question 1 (33 points): Base-b digits

Every non-negative integer can be written in base `b`, using the digits `0, 1, ..., b-1`. For example, `10` in base `2` is `1010` (because `1·8 + 0·4 + 1·2 + 0·1 = 10`), and `100` in base `7` is `202` (because `2·49 + 0·7 + 2·1 = 100`).

Implement a function with the signature:

```c
long long midterm_quiz_q1(int n, int b);
```

The function receives a non-negative integer `n` and a base `b`, and returns the number whose **decimal** digits are exactly the digits of `n` written in base `b`. For example, for `n = 10` and `b = 2` it returns the number `1010` (one thousand and ten).

**Notes:**
- You are given a program that reads two integers `n` and `b` from the user, calls the function and prints the value it returns.
- You may assume `0 <= n <= 250,000` and `2 <= b <= 9`.
- The representation of `0` in any base is `0`.
- Pay attention: the returned value may be too large for an `int`.

### Example 1

Input:
```
10 2
```
Output:
```
1010
```
10 = 1·8 + 0·4 + 1·2 + 0·1.

### Example 2

Input:
```
100 7
```
Output:
```
202
```
100 = 2·49 + 0·7 + 2·1.

### Example 3

Input:
```
250000 2
```
Output:
```
111101000010010000
```
18 binary digits: far more than an int can hold.


## Question 2 (33 points): Alphabetical order

An array contains English letters, both uppercase and lowercase. We say that the array is **in alphabetical order** if, *ignoring case*, no letter comes earlier in the alphabet than the letter before it. Equal letters (in any case) may appear next to each other.

For example, `{'a', 'B', 'b', 'C', 'z'}` is in alphabetical order (`'B'` and `'b'` count as the same letter). In `{'A', 'c', 'B', 'd'}` the order breaks at index `2`, because `'B'` comes before `'c'` in the alphabet.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` letters. If the array is in alphabetical order it returns `-1`; otherwise it returns the **smallest** index `i` such that `arr[i]` comes earlier in the alphabet than `arr[i - 1]` (ignoring case).

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 1000` and that the array contains only English letters (`'a'`–`'z'` and `'A'`–`'Z'`).
- You do not need to know the ASCII values of the letters.

### Example 1

Input:
```
5
a B b C z
```
Output:
```
-1
```
Ignoring case the letters are a, b, b, c, z — in order.

### Example 2

Input:
```
4
A c B d
```
Output:
```
2
```
'B' comes before 'c' in the alphabet.

### Example 3

Input:
```
2
Z a
```
Output:
```
1
```
Ignoring case, 'Z' is the last letter of the alphabet and 'a' the first.


## Question 3 (34 points): Majority element

An element of an array is a **majority element** if it appears in the array **more than** `n / 2` times, i.e. in strictly more than half of the positions. An array has at most one majority element.

For example, in `{3, 1, 3, 3, 2}` the value `3` appears 3 times out of 5, so it is the majority element. The array `{1, 2, 1, 2}` has no majority element: each value fills exactly half of the array, which is not enough.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` non-negative integers and returns its majority element, or `-1` if there is none.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and `0 <= arr[i] <= 1,000,000,000`.
- A solution in `O(n^2)` time is acceptable. *Challenge:* can you do it in `O(n)` time and `O(1)` extra memory?
- Be careful with integer division when `n` is odd.

### Example 1

Input:
```
5
3 1 3 3 2
```
Output:
```
3
```
3 appears 3 times, and 3 > 5 / 2 = 2.5.

### Example 2

Input:
```
4
1 2 1 2
```
Output:
```
-1
```
Each value appears exactly 2 times — half of the array is not more than half.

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
A single element is always the majority.
