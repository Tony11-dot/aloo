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
    // Peel the digits off a copy (rest), so that n itself stays intact for
    // the divisibility test. Check digit != 0 first: n % 0 is undefined.
    int count = 0;
    for (long long rest = n; rest > 0; rest /= BASE) {
        int digit = rest % BASE;
        if (digit != 0 && rest % digit == 0) {
            count++;
        }
    }
    return count;
}
