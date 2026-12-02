#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(long long n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    long long n;
    if (scanf("%lld", &n) != 1) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(n));
    return 0;
}

#define BASE 10

int midterm_quiz_q1(long long n) {
    // Find the largest power of 10 that is <= n, so the digits can be read
    // from left to right. (Comparing with n / BASE keeps power from overflowing.)
    long long power = 1;
    while (power <= n / BASE) {
        power *= BASE;
    }
    int prev_parity = (n / power) % 2;  // parity of the first (leftmost) digit
    if (prev_parity == 0) {
        return 1;
    }
    int position = 1;
    for (power /= BASE; power > 0; power /= BASE) {
        position++;
        int parity = (n / power) % BASE % 2;
        if (parity == prev_parity) {
            return position;  // the first digit that breaks the alternation
        }
        prev_parity = parity;
    }
    return 0;
}
