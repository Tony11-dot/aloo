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
    // Walk the digits right-to-left keeping a window of three: right, mid, left.
    if (n < 100) {
        return 0;  // fewer than three digits: no digit has two neighbours
    }
    int right = n % BASE;
    n /= BASE;
    int mid = n % BASE;
    n /= BASE;
    int peaks = 0;
    while (n > 0) {
        int left = n % BASE;
        if (mid >= left && mid >= right) {
            peaks++;
        }
        right = mid;
        mid = left;
        n /= BASE;
    }
    return peaks;
}
