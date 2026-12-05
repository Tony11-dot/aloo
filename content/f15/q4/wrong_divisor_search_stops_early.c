#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool exam_q4(int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 1;
    printf("%s %d %d", exam_q4(n, k) ? "true" : "false", n, k);
    return 0;
}

// The smallest divisor of n that is at least d (n itself when there is none up to its square root).
// It is a prime when d starts from 2. Recursive: no loops.
int smallest_divisor(int n, int d) {
    if (d * d >= n) return n;
    if (n % d == 0) return d;
    return smallest_divisor(n, d + 1);
}

bool exam_q4(int n, int k) {
    // Nothing is left: n was a product of small primes.
    if (n == 1) return true;
    // The smallest divisor of n is a prime factor of n.
    int prime = smallest_divisor(n, 2);
    if (prime > k) return false;
    // Divide it out and check the rest.
    return exam_q4(n / prime, k);
}
