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
        case 1: return 'g'; // g: the inner loop runs n + n/3 + n/9 + ... which is a geometric sum, Θ(n)
        case 2: return 'a'; // a: a few int variables
        case 3: return 'g'; // g: T(n) = 2T(n/2) + Θ(1) makes about n calls
        case 4: return 'c'; // c: the recursion is log n frames deep
        case 5: return 'k'; // k: for each i the two loops cost i, and 1 + 2 + ... + n is about n^2/2
        case 6: return 'g'; // g: each block is freed, so at most one block of at most n ints exists at a time
    }
    return '?';
}
