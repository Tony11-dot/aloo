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
        case 1: return 'f'; // f: i runs about sqrt(n) times and j doubles from i up to n, about log n times
        case 2: return 'h'; // h: nothing is freed: for each i we keep log n blocks of i ints, sum over i is n log n
        case 3: return 'n'; // n: aux2(m) costs m + 2T(m/2) = m log m with m = n^3, so n^3 log n
        case 4: return 'c'; // c: the recursion is log(n^3) levels deep, one frame each
    }
    return '?';
}
