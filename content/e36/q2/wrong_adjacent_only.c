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

int mt_q2(int num) {
    // counts a digit again whenever it differs from the digit before it
    int distinct = 1;
    int prev = num % 10;
    num /= 10;
    while (num > 0) {
        int digit = num % 10;
        if (digit != prev) {
            distinct++;
        }
        prev = digit;
        num /= 10;
    }
    return distinct;
}
