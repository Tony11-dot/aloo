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
    bool present[10] = {false};
    int digits = 0;
    do {
        present[num % 10] = true;
        digits++;
        num /= 10;
    } while (num > 0);
    for (int digit = 1; digit <= digits; digit++) {  // digits 1..d instead of 0..d-1
        if (digit < 10 && !present[digit]) {
            return 0;
        }
    }
    return digits;
}
