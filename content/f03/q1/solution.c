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
        case 1: return 'b'; // b: i is squared every round (3, 12, 147, ...), so it passes n after about log log n rounds
        case 2: return 'a'; // a: a few int variables
        case 3: return 'h'; // h: the inner loop runs n - i times for i = n, n/2, n/4, ...: n log n minus a geometric sum
        case 4: return 'a'; // a: a few int variables
        case 5: return 'v'; // v: two calls with n - 1, so 2^n calls in total
        case 6: return 'g'; // g: the recursion is n levels deep, one frame each
    }
    return '?';
}
