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

#define BASE 10
#define MAX_DIGITS 19   // 10^18 has 19 digits

long long midterm_quiz_q1(long long n, int k) {
    // Store the digits of n from left to right: digits[0] is the most significant.
    int len = 1;
    for (long long rest = n; rest >= BASE; rest /= BASE) {
        len++;
    }
    int digits[MAX_DIGITS];
    for (int i = len - 1; i >= 0; i--) {
        digits[i] = n % BASE;
        n /= BASE;
    }
    // Greedy: choose the kept digits one by one, from left to right.
    // The j-th kept digit must leave keep-1-j digits after it, so it is taken
    // from positions from..len-keep+j; the largest one there is best, and among
    // equal largest digits the leftmost one, which leaves the most choice later.
    int keep = len - k;
    int from = 0;
    long long result = 0;
    for (int j = 0; j < keep; j++) {
        int best = from;
        for (int i = from + 1; i <= len - keep + j; i++) {
            if (digits[i] >= digits[best]) {
                best = i;
            }
        }
        result = result * BASE + digits[best];
        from = best + 1;
    }
    return result;
}
