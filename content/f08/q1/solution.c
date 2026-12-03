#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

char exam_q1(int part);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int part;
    if (scanf("%d", &part) != 1) return 1;
    printf("%c", exam_q1(part));
    return 0;
}

// Replace each '?' with the letter (a-z) of your answer from the table.
char exam_q1(int part) {
    switch (part) {
        case 1: return 'l'; // l: i is squared every round (2, 4, 16, 256, ...), so about log log n rounds of n^2 prints
        case 2: return 'a'; // a: a few int variables
        case 3: return 'h'; // h: T(m) = 3T(m/3) + Θ(m) is n log n
        case 4: return 'c'; // c: the recursion is log_3 n frames deep
        case 5: return 'c'; // c: i doubles, so the loop runs about log n times and malloc takes constant time
        case 6: return 'k'; // k: nothing is freed: n * (1 + 2 + 4 + ... + n) is about 2n^2
    }
    return '?';
}
