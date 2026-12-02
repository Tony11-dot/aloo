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

#define BASE 10

// Returns true if no digit appears in x more than once.
bool hasDistinctDigits(int x) {
    int previous = -1;   // the digit to the right of the current one
    while (x > 0) {              // for x == 0 the loop is skipped: 0 is a single digit
        int digit = x % BASE;
        if (digit == previous) {
            return false;
        }
        previous = digit;
        x /= BASE;
    }
    return true;
}

int midterm_quiz_q1(int a, int b) {
    int count = 0;
    for (int x = a; x <= b; x++) {
        if (hasDistinctDigits(x)) {
            count++;
        }
    }
    return count;
}
