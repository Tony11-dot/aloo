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
        case 1: return '?'; // f1: time
        case 2: return '?'; // f1: extra space
        case 3: return '?'; // f2: time
        case 4: return '?'; // f2: extra space
        case 5: return '?'; // f3: time
        case 6: return '?'; // f3: extra space
    }
    return '?';
}
