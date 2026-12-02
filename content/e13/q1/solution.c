#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(n));
    return 0;
}

#define BASE 10

int midterm_quiz_q1(int n) {
    if (n == 0) {
        return 0;
    }
    // count[d] = how many times the digit d appears in n.
    int count[BASE] = {0};
    while (n > 0) {
        count[n % BASE]++;
        n /= BASE;
    }
    // The first digit must be the smallest NON-zero digit (n > 0, so one exists).
    int first = 1;
    while (count[first] == 0) {
        first++;
    }
    count[first]--;
    // All the remaining digits (zeros included) follow in increasing order.
    // The result is a rearrangement of n's digits, so it is <= n and fits in an int.
    int result = first;
    for (int d = 0; d < BASE; d++) {
        for (int i = 0; i < count[d]; i++) {
            result = result * BASE + d;
        }
    }
    return result;
}
