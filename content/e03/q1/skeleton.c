#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool midterm_quiz_q1(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int t;
    if (scanf("%d", &t) != 1) {
        return 1;
    }
    for (int i = 0; i < t; i++) {
        int n;
        if (scanf("%d", &n) != 1) {
            return 1;
        }
        if (i > 0) {
            printf(" ");
        }
        printf("%d", midterm_quiz_q1(n));
    }
    return 0;
}

bool midterm_quiz_q1(int n) {
    // Write your code here (you can change the next line):
    return false;
}
