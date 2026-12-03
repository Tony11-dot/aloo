#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"

void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mt_q2(int num);

// Uncomment the first line in main if you don't know the answer.
// Otherwise, do not change main!!!
int main() {
    // printIDontKnow();
    int num;
    if (scanf("%d", &num) != 1) return 1;
    printf("%d", mt_q2(num));
    return 0;
}

// returns base raised to the power exp (exp >= 1)
int power(int base, int exp) {
    int result = 1;
    for (int i = 0; i < exp; i++) {
        result *= base;
    }
    return result;
}

int mt_q2(int num) {
    // first, count the digits
    int digits = 0;
    int rest = num;
    do {
        digits++;
        rest /= 10;
    } while (rest > 0);
    // then, add every digit raised to the power digits
    int sum = 0;
    rest = num;
    do {
        sum += power(rest % 10, digits);
        rest /= 10;
    } while (rest > 0);
    return sum;
}
