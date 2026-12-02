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
    int digits = 1;
    int bad_from_right = 0;
    int right = n % BASE;
    n /= BASE;
    while (n > 0) {
        int left = n % BASE;
        if (bad_from_right == 0 && left % 2 == right % 2) {
            bad_from_right = digits;
        }
        digits++;
        right = left;
        n /= BASE;
    }
    if (bad_from_right == 0) {
        return 0;
    }
    return digits - bad_from_right + 1;
}
