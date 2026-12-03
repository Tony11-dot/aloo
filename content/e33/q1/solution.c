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

#define DIGITS 10

int midterm_quiz_q1(int n) {
    bool seen[DIGITS] = {false};
    do {
        seen[n % 10] = true;
        n /= 10;
    } while (n > 0);  // do-while, so that n = 0 marks the digit 0
    int absent = 0;
    for (int d = 0; d < DIGITS; d++) {
        if (!seen[d]) {
            absent++;
        }
    }
    return absent;
}
