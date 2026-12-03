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

int midterm_quiz_q1(int n) {
    int count = 0;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            // d is the smallest remaining divisor, so it must be a prime
            count++;
            while (n % d == 0) {
                n /= d;
            }
        }
    }
    return count;
}
