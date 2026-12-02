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
    // count[d] = how many times the digit d appears in n.
    int count[BASE] = {0};
    do {  // a do-while loop, so that n == 0 still counts its single digit 0
        count[n % BASE]++;
        n /= BASE;
    } while (n > 0);
    // Scan from the largest digit down and switch only to a strictly larger
    // count: on a tie we keep the larger digit.
    int best = BASE - 1;
    for (int d = BASE - 2; d >= 0; d--) {
        if (count[d] >= count[best]) {
            best = d;
        }
    }
    return best;
}
