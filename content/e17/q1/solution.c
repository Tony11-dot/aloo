#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

long long midterm_quiz_q1(long long n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    long long n;
    if (scanf("%lld", &n) != 1) {
        return 1;
    }
    printf("%lld", midterm_quiz_q1(n));
    return 0;
}

#define BASE 10

long long midterm_quiz_q1(long long n) {
    // Counting sort on the digits: count how many times each digit appears,
    // then rebuild the number from the largest digit down to the smallest.
    int count[BASE] = {0};
    while (n > 0) {
        count[n % BASE]++;
        n /= BASE;
    }
    long long result = 0;
    for (int digit = BASE - 1; digit >= 0; digit--) {
        for (int i = 0; i < count[digit]; i++) {
            result = result * BASE + digit;
        }
    }
    return result;
}
