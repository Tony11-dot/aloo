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

#define BASE 10

// Number of digits of n (the number 0 has one digit).
int count_digits(int n) {
    int digits = 1;
    while (n >= BASE) {
        n /= BASE;
        digits++;
    }
    return digits;
}

bool midterm_quiz_q1(int n) {
    int digits = count_digits(n);
    int half = digits / 2;
    // Walk the digits from the units digit (position 0) up to the leading one.
    // Positions 0..half-1 form the right half and positions digits-half..digits-1
    // form the left half; for an odd number of digits the middle one is skipped.
    int right_sum = 0, left_sum = 0;
    for (int pos = 0; pos < digits; pos++) {
        int digit = n % BASE;
        if (pos < (digits + 1) / 2) {
            right_sum += digit;
        } else if (pos >= digits - half) {
            left_sum += digit;
        }
        n /= BASE;
    }
    return left_sum == right_sum;
}
