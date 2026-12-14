#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

unsigned int ladder(unsigned int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int q;
    if (scanf("%d", &q) != 1) return 1;
    for (int i = 0; i < q; i++) {
        unsigned int n;
        if (scanf("%u", &n) != 1) return 1;
        printf("%u\n", ladder(n));
    }
    return 0;
}

unsigned int ladder(unsigned int n) {
    if (n <= 2) return n;         // 1 step: 1 way; 2 steps: 1+1 or 2
    return ladder(n - 1) + ladder(n - 2);   // first move: one step, or two
}
