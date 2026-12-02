#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int a, int b);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int a, b;
    if (scanf("%d %d", &a, &b) != 2) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(a, b));
    return 0;
}

bool is_prime(int x) {
    if (x < 2) {
        return false;  // 1 is not prime
    }
    // If x = p * q with 1 < p <= q, then p * p <= x: trying d up to sqrt(x) is enough.
    for (int d = 2; d * d <= x; d++) {
        if (x % d == 0) {
            return false;
        }
    }
    return true;
}

int midterm_quiz_q1(int a, int b) {
    int primes = 0;
    for (int x = a; x <= b; x++) {
        if (is_prime(x)) {
            primes++;
        }
    }
    return primes;
}
