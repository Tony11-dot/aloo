#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

long long midterm_quiz_q1(int n, int b);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, b;
    if (scanf("%d %d", &n, &b) != 2) {
        return 1;
    }
    printf("%lld", midterm_quiz_q1(n, b));
    return 0;
}

long long midterm_quiz_q1(int n, int b) {
    // Write your code here (you can change the next line):
    return 0;
}
