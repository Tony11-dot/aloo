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

int midterm_quiz_q1(int a, int b) {
    int differences = 0;
    // compare digit by digit from the right; a missing digit counts as 0
    while (a > 0 || b > 0) {
        if (a % 10 != b % 10 && a % 10 != 0 && b % 10 != 0) {
            differences++;
        }
        a /= 10;
        b /= 10;
    }
    return differences;
}
