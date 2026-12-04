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
    int digits = 0;
    for (int t = num; t > 0; t /= 10) digits++;
    int power = 1;
    for (int i = 0; i < digits / 2; i++) power *= 10;  // only the middle split
    int first = num / power;
    int second = num % power;
    return first > second ? first - second : second - first;
}
