#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(char* s);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char* s = (char*) malloc(n + 1);
    if (!s) return 1;
    if (scanf("%s", s) != 1) return 1;

    printf("%d", exam_q4(s));
    free(s);
    return 0;
}

int exam_q4(char* s) {
    // Write your code here (you can change the next line):
    return 0;
}
