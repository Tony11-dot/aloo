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

#define BASE 10

int digit_sum(int x) {
    int sum = 0;
    while (x > 0) {
        sum += x % BASE;
        x /= BASE;
    }
    return sum;
}

int midterm_quiz_q1(int n) {
    // Try the numbers above n one by one. The search always stops: 10 * n
    // (n followed by a 0) has the same digit sum, so we never pass it.
    int target = 0;
    while (n > 0) {
        target += n % BASE;
        n /= BASE;
    }
    int candidate = n + 1;
    while (digit_sum(candidate) != target) {
        candidate++;
    }
    return candidate;
}
