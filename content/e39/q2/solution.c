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
    int best = num;  // any split gives a difference below num
    // power = 10^k: the last k digits are the second part
    for (int power = 10; power <= num; power *= 10) {
        int first = num / power;
        int second = num % power;  // leading zeros vanish by themselves
        int diff = first > second ? first - second : second - first;
        if (diff < best) best = diff;
    }
    return best;
}
