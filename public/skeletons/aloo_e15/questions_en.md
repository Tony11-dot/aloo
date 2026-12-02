# Primes & Prefixes

## Question 1 (33 points): Sum of prime factors

Every integer `n >= 2` can be written as a product of prime numbers in exactly one way (up to the order of the factors) — its **prime factorization**. For example, `12 = 2 * 2 * 3`, `13 = 13` and `1000 = 2 * 2 * 2 * 5 * 5 * 5`.

Implement a function with the signature:

```c
int midterm_quiz_q1(int n);
```

The function receives an integer `n >= 2` and returns the **sum of the prime factors of `n`, counted with multiplicity** (a prime that appears several times in the factorization is added that many times). For example, for `12` the function returns `2 + 2 + 3 = 7`.

**Notes:**
- You are given a program that reads an integer from the user, calls the function and prints the value it returns.
- You may assume `2 <= n <= 1,000,000,000`.
- **Requirement:** the running time must be `O(sqrt(n))`. Trying every number up to `n` is far too slow when `n` is a large prime.

### Example 1

Input:
```
12
```
Output:
```
7
```
12 = 2 * 2 * 3, and 2 + 2 + 3 = 7.

### Example 2

Input:
```
999999937
```
Output:
```
999999937
```
999999937 is prime: it is its own only prime factor.

### Example 3

Input:
```
1000000000
```
Output:
```
63
```
10^9 = 2^9 * 5^9, so the sum is 9 * 2 + 9 * 5 = 63.


## Question 2 (33 points): First unique letter

A letter is **unique** in an array if it appears in the array **exactly once**.

Implement a function with the signature:

```c
char midterm_quiz_q2(char arr[], int n);
```

The function receives an array of `n` lowercase English letters and returns the unique letter that appears **first in the array** (the one with the smallest index). If the array contains no unique letter, the function returns the character `'-'`.

For example, in `{'a', 'b', 'a', 'c', 'b'}` only `'c'` is unique, so the function returns `'c'`. In `{'z', 'z', 'y', 'x'}` both `'y'` and `'x'` are unique, and `'y'` appears first.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the character it returns.
- You may assume `1 <= n <= 2000` and that the array contains only lowercase English letters.
- "First" refers to the position in the array, not to the order of the alphabet.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
5
a b a c b
```
Output:
```
c
```
'a' and 'b' appear twice each; 'c' appears once.

### Example 2

Input:
```
4
z z y x
```
Output:
```
y
```
'y' and 'x' are unique; 'y' comes first in the array (even though 'x' comes first in the alphabet).

### Example 3

Input:
```
4
a b b a
```
Output:
```
-
```
Every letter appears twice.


## Question 3 (34 points): Balance points

An index `i` of an array is called a **balance point** if the element `arr[i]` is equal to the sum of all the elements **before** it, `arr[0] + arr[1] + ... + arr[i-1]`. For `i = 0` there are no elements before it, and their sum is `0`.

Implement a function with the signature:

```c
int midterm_quiz_q3(int arr[], int n);
```

The function receives an array of `n` integers and returns the number of balance points in it.

**Notes:**
- You are given a program that reads the length of the array and its elements, calls the function and prints the value it returns.
- You may assume `1 <= n <= 2000` and `-1,000,000,000 <= arr[i] <= 1,000,000,000`.
- Be careful: the sums can be much larger than the largest `int`.
- Aim for a solution that runs in `O(n)` time.

### Example 1

Input:
```
6
3 3 6 1 13 26
```
Output:
```
4
```
Indices 1, 2, 4 and 5: 3 = 3, 6 = 3 + 3, 13 = 3 + 3 + 6 + 1 and 26 = 3 + 3 + 6 + 1 + 13.

### Example 2

Input:
```
3
0 0 0
```
Output:
```
3
```
Every element is 0 and so is every sum before it — including the empty sum before index 0.

### Example 3

Input:
```
4
-2 -2 5 -4
```
Output:
```
1
```
Only index 1: the sum before it is -2. Before index 3 the sum is 1, not -4.
