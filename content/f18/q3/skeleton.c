#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(char* s);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len;
    if (scanf("%d", &len) != 1) return 1;
    char* s = (char*) malloc(len + 1);
    if (!s || scanf("%s", s) != 1) return 1;

    exam_q3(s);

    printf("%s", s);
    free(s);
    return 0;
}

void exam_q3(char* s) {
    // Write your code here (you can change the next line):
    return;
}
