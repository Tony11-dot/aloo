# Clocks & Zigzags

## Question 1 (33 points): Forward on the clock

A 24-hour clock shows the times `00:00` to `23:59`; one minute after `23:59` it shows `00:00` again.

Implement a function with the signature:

```c
int midterm_quiz_q1(int h1, int m1, int h2, int m2);
```

The function receives two times, `h1:m1` and `h2:m2`, and returns the number of minutes the clock has to move **forward** from `h1:m1` until it first shows `h2:m2`. If the two times are equal, the function returns `0`.

For example, from `22:50` to `01:10` the clock moves forward 70 minutes until midnight and another 70 minutes after it, so the function returns `140`.

**Notes:**
- You are given a program that reads two times in the format `HH:MM` from the user, calls the function and prints the value it returns.
- You may assume `0 <= h1, h2 <= 23` and `0 <= m1, m2 <= 59`.
- The clock only moves forward: the answer is always between `0` and `1439`.

### Example 1

Input:
```
08:30 10:15
```
Output:
```
105
```
1 hour and 45 minutes = 105 minutes.

### Example 2

Input:
```
22:50 01:10
```
Output:
```
140
```
70 minutes until midnight, then 70 more.

### Example 3

Input:
```
13:00 12:59
```
Output:
```
1439
```
12:59 is one minute before 13:00, so going forward takes a whole day minus one minute.


## Question 2 (33 points): Run-length encoding

**Run-length encoding** compresses a sequence of letters by replacing every *maximal* run of equal letters:

- a run of length 1 is written as just the letter;
- a longer run is written as the letter followed by the run's length in decimal.

For example, `aaabcc` is encoded as `a3bc2`, and a run of twelve `z`'s is encoded as `z12`.

Implement a function with the signature:

```c
int midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the **length** (number of characters) of its run-length encoding. You do not need to build the encoding itself.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and that the array contains only lowercase English letters.
- Runs can be long: a run length may have more than one digit.

### Example 1

Input:
```
6
a a a b c c
```
Output:
```
5
```
The encoding is a3bc2: 5 characters.

### Example 2

Input:
```
12
z z z z z z z z z z z z
```
Output:
```
3
```
The encoding is z12: the count has two digits.

### Example 3

Input:
```
4
x y y x
```
Output:
```
4
```
The encoding is xy2x: the two x's are separate runs.


## Question 3 (34 points): Longest zigzag

A sequence of numbers is a **zigzag** if every two consecutive elements are different, and the steps between them alternate in direction: up, down, up, ... or down, up, down, ... . A single element is a zigzag of length 1, and two different elements form a zigzag of length 2.

For example, `{1, 5, 2, 8}` is a zigzag (up, down, up), while `{1, 5, 8}` (up, up) and `{4, 4}` (no step) are not.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the length of the **longest zigzag made of consecutive elements** of the array (a subarray).

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000`. The elements can be **any** values of type `int`.
- Your solution must run in `O(n)` time.
- Careful: the difference of two elements does not always fit in an `int`.

### Example 1

Input:
```
7
1 5 2 8 8 3 4
```
Output:
```
4
```
{1, 5, 2, 8} is a zigzag; the equal pair 8, 8 breaks it, and {8, 3, 4} has length only 3.

### Example 2

Input:
```
4
1 2 3 4
```
Output:
```
2
```
Every step goes up, so a zigzag can contain only one step.

### Example 3

Input:
```
3
6 6 6
```
Output:
```
1
```
All elements are equal: the longest zigzag is a single element.
