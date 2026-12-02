# Days, Runs & Zeros

## Question 1 (33 points): Day of the year

In the Gregorian calendar a year is a **leap year** if it is divisible by 4, except for years divisible by 100, which are leap years only if they are also divisible by 400. For example, 2024 and 2000 are leap years, while 2023 and 1900 are not. In a leap year February has 29 days instead of 28.

The lengths of the months (January to December) in a non-leap year are: `31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31`.

Implement a function with the signature:

```c
int midterm_quiz_q1(int d, int m, int y);
```

The function receives a date — day `d`, month `m` and year `y` — and returns the serial number of that day within its year: `1` for January 1st, `2` for January 2nd, and so on up to `365` (or `366` in a leap year) for December 31st.

**Notes:**
- You are given a program that reads three integers `d m y` from the user, calls the function and prints the value it returns.
- You may assume the date is valid: `1 <= m <= 12`, `1 <= y <= 9999`, and `d` is a legal day of month `m` in year `y` (for example, the input `29 2 y` appears only when `y` is a leap year).
- You may use a local array to hold the lengths of the months.

### Example 1

Input:
```
1 3 2024
```
Output:
```
61
```
2024 is a leap year: 31 (January) + 29 (February) + 1 = 61.

### Example 2

Input:
```
1 3 1900
```
Output:
```
60
```
1900 is divisible by 100 but not by 400, so it is not a leap year: 31 + 28 + 1 = 60.

### Example 3

Input:
```
14 2 2024
```
Output:
```
45
```
31 days of January + 14. The extra day of a leap year does not matter yet in February.


## Question 2 (33 points): Longest run

A **run** in an array of characters is a sequence of consecutive positions that all hold the same character.

For example, the array `{'a', 'b', 'b', 'b', 'a', 'a', 'c'}` is made of the runs `a`, `bbb`, `aa` and `c`, and the longest of them is `bbb`, of length 3. Note that the two runs of `a` are separate runs: the characters of a run must be *consecutive*.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` characters and returns the length of the longest run in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume the array contains only lowercase English letters and `1 <= n <= 1000`.

### Example 1

Input:
```
7
a b b b a a c
```
Output:
```
3
```
The runs are a, bbb, aa, c; the longest is bbb.

### Example 2

Input:
```
4
x y z w
```
Output:
```
1
```
All the characters differ, so every run has length 1.

### Example 3

Input:
```
5
q q q q q
```
Output:
```
5
```
The whole array is a single run.


## Question 3 (34 points): Zeros to the end

Implement a function with the signature:

```c
void midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and rearranges it **in place** so that all the zeros are moved to the end of the array, while the non-zero elements keep their original *relative order*.

For example, the array `{0, 5, 0, -2, 3, 0, 7}` becomes `{5, -2, 3, 7, 0, 0, 0}`: the non-zero elements still appear in the order `5, -2, 3, 7`.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and then prints the array (its elements separated by spaces).
- You may assume `1 <= n <= 100,000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- Required complexity: `O(n)` time and `O(1)` extra memory — do not allocate another array.
- Moving an element one step at a time (as in bubble sort) takes `O(n^2)` time in the worst case and will not receive full points.

### Example 1

Input:
```
7
0 5 0 -2 3 0 7
```
Output:
```
5 -2 3 7 0 0 0
```
The three zeros move to the end; 5, -2, 3, 7 keep their order.

### Example 2

Input:
```
4
3 1 4 1
```
Output:
```
3 1 4 1
```
There are no zeros, so the array does not change.

### Example 3

Input:
```
5
0 0 9 0 8
```
Output:
```
9 8 0 0 0
```
Consecutive zeros are moved too.
