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

#define DIGITS 4
#define BASE 10
#define KAPREKAR 6174

// One step of the routine: big - small, both built from the four digits of n
// (a number below 1000 is padded with leading zeros).
int kaprekar_step(int n) {
    // count[d] = how many of the four digits are equal to d. Extracting exactly
    // DIGITS digits counts the leading zeros of a short number automatically.
    int count[BASE] = {0};
    for (int i = 0; i < DIGITS; i++) {
        count[n % BASE]++;
        n /= BASE;
    }
    // Reading the counts from 9 down to 0 lists the digits in descending order,
    // and from 0 up to 9 in ascending order: no sorting needed.
    int big = 0, small = 0;
    for (int d = BASE - 1; d >= 0; d--) {
        for (int k = 0; k < count[d]; k++) {
            big = big * BASE + d;
        }
    }
    for (int d = 0; d < BASE; d++) {
        for (int k = 0; k < count[d]; k++) {
            small = small * BASE + d;
        }
    }
    return big - small;
}

int midterm_quiz_q1(int n) {
    int steps = 0;
    do {
        n = kaprekar_step(n);
        steps++;
    } while (n != KAPREKAR);
    return steps;
}
