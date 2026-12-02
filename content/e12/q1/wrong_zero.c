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
    // Walk the digits right-to-left. run = length of the run that the current
    // digit belongs to; best = longest run seen so far.
    int prev = -1;  // no digit seen yet
    int run = 0;
    int best = 0;
    while (n > 0) {
        int digit = n % BASE;
        if (digit == prev) {
            run++;
        } else {
            run = 1;  // a new run starts here
        }
        if (run > best) {
            best = run;
        }
        prev = digit;
        n /= BASE;
    }
    return best;
}
