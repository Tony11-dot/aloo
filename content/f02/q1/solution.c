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
        case 1: return 'g'; // g: k = (n/2)/n is 0, so every inner f1(k) is a constant-time base case and the loop runs n/2 times
        case 2: return 'k'; // k: malloc(i * 1) is never freed: 0 + 1 + ... + n/2 is about n^2/8 ints
        case 3: return 'c'; // c: every f2/aux2 round divides the argument by 5, so there are about log n calls
        case 4: return 'c'; // c: the recursion is about log n frames deep and nothing else is allocated
    }
    return '?';
}
