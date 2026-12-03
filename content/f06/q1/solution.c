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
        case 1: return 'g'; // g: the inner loop runs 1 + 2 + 4 + ... < 2n times in total
        case 2: return 'a'; // a: a few int variables
        case 3: return 'c'; // c: n is halved in every call, so there are about log n calls
        case 4: return 'c'; // c: about log n frames on the stack
        case 5: return 'k'; // k: n + (n-1) + ... + 1 prints
        case 6: return 'a'; // a: a few int variables
    }
    return '?';
}
