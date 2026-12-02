# Primes, Brackets & Profit

## Question 1 (33 points): Primes in a range

A **prime number** is an integer greater than 1 whose only positive divisors are 1 and itself. For example, 2, 3, 5, 7 and 11 are prime, while 1, 4, 9 and 15 are not.

Implement a function with the signature:

```c
int midterm_quiz_q1(int a, int b);
```

The function receives two integers `a <= b` and returns how many prime numbers lie in the range `[a, b]` (including `a` and `b` themselves).

**Notes:**
- You are given a program that reads two integers `a b` from the user, calls the function and prints the value it returns.
- You may assume `1 <= a <= b <= 1,000,000` and `b - a <= 10,000`.
- Required complexity: `O((b - a + 1) * sqrt(b))`. Trying every number below `x` as a divisor of `x` is too slow.
- A helper function `bool is_prime(int x)` is welcome.

### Example 1

Input:
```
10 20
```
Output:
```
4
```
11, 13, 17 and 19.

### Example 2

Input:
```
1 30
```
Output:
```
10
```
2, 3, 5, 7, 11, 13, 17, 19, 23, 29 (remember that 1 is not prime).

### Example 3

Input:
```
24 28
```
Output:
```
0
```
24, 25, 26, 27 and 28 are all composite (25 = 5 * 5).


## Question 2 (33 points): Balanced brackets

A sequence of brackets is called **balanced** if every opening bracket `(`, `[` or `{` is closed by a closing bracket of the *same type*, the brackets are closed in the right order (the most recently opened bracket is closed first), and no closing bracket appears without a matching opening bracket before it.

For example:
- `{[()()]}` and `()[]{}` are balanced.
- `([)]` is not balanced: `[` is opened after `(`, but `(` is closed first.
- `(()` is not balanced: one of the `(` is never closed.
- `())(` is not balanced: the second `)` has no matching `(`.

Implement a function with the signature:

```c
bool midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` bracket characters and returns `true` if the sequence is balanced and `false` otherwise.

**Notes:**
- You are given a program that reads a number `t` and then `t` arrays (for each array: its length and then its characters), calls the function on each array and prints the results separated by spaces (`1` for `true`, `0` for `false`).
- You may assume each array contains only the characters `( ) [ ] { }` and `1 <= n <= 1000`.
- Hint: use a local `char` array of size `MAX_LEN` (with `#define MAX_LEN 1000`) as a **stack** of the brackets that are still open.
- Required complexity: `O(n)` time.

### Example 1

Input:
```
3
8
{ [ ( ) ( ) ] }
6
( ) [ ] { }
4
( [ ) ]
```
Output:
```
1 1 0
```
The first two are balanced; in ([)] the ( is closed before the [ that was opened after it.

### Example 2

Input:
```
4
3
( ( )
4
( ) ) (
1
]
2
{ }
```
Output:
```
0 0 0 1
```
(() leaves a ( open; in ())( the second ) has nothing to close; ] alone has nothing to close; {} is balanced.


## Question 3 (34 points): Best trade

The array `arr` holds the price of a share on `n` consecutive days: `arr[i]` is the price on day `i`. You may buy the share once, on some day `i`, and sell it on a **later** day `j > i`; your profit is `arr[j] - arr[i]`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function returns the maximum of `arr[j] - arr[i]` over all pairs of days with `j > i`. If no pair gives a positive profit (for example, the price never rises), the function returns `0`.

For example, for the prices `{7, 1, 5, 3, 6, 4}` the best trade is to buy on day 1 (price 1) and sell on day 4 (price 6), for a profit of 5. Selling at the price 7 is impossible: day 0 comes before day 1.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 100,000` and `1 <= arr[i] <= 1,000,000,000`.
- Required complexity: `O(n)` time. Checking every pair of days (`O(n^2)`) will not receive full points.

### Example 1

Input:
```
6
7 1 5 3 6 4
```
Output:
```
5
```
Buy at 1 (day 1), sell at 6 (day 4).

### Example 2

Input:
```
5
9 7 4 3 1
```
Output:
```
0
```
The price only falls, so no trade makes a profit.

### Example 3

Input:
```
4
2 10 1 9
```
Output:
```
8
```
Buy at 2 and sell at 10 (or buy at 1 and sell at 9). 10 - 1 = 9 is not allowed: day 2 (price 1) comes after day 1 (price 10).
