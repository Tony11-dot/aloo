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
    bool seen[10] = {false};
    int distinct = 0;
    do {  // do-while, so that the number 0 is handled too
        int digit = num % 10;
        if (!seen[digit]) {
            seen[digit] = true;
            distinct++;
        }
        num /= 10;
    } while (num > 0);
    return distinct;
}
