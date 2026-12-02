#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

long long midterm_quiz_q1(long long n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    long long n;
    int k;
    if (scanf("%lld %d", &n, &k) != 2) {
        return 1;
    }
    printf("%lld", midterm_quiz_q1(n, k));
    return 0;
}

long long midterm_quiz_q1(long long n, int k) {
    // Write your code here (you can change the next line):
    return 0;
}
