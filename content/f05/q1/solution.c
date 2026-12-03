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
        case 1: return 'k'; // k: two nested loops of n iterations each
        case 2: return 'a'; // a: a few int variables
        case 3: return 'c'; // c: i doubles every round, so the loop runs about log n times
        case 4: return 'a'; // a: a few int variables
        case 5: return 'g'; // g: n calls, one print each
        case 6: return 'g'; // g: n frames on the stack at the deepest point
    }
    return '?';
}
