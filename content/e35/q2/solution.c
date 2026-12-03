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
    // mark the digits that appear in num, and count the digits
    bool present[10] = {false};
    int digits = 0;
    do {
        present[num % 10] = true;
        digits++;
        num /= 10;
    } while (num > 0);
    // a special number contains every digit 0 .. digits-1
    for (int digit = 0; digit < digits; digit++) {
        if (!present[digit]) {
            return 0;
        }
    }
    return digits;
}
