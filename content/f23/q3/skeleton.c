#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define LETTERS 26

int exam_q3(char* str);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len;
    if (scanf("%d", &len) != 1) return 1;
    char* str = (char*) malloc(len + 1);
    if (!str || scanf("%s", str) != 1) return 1;

    printf("%d", exam_q3(str));
    free(str);
    return 0;
}

int exam_q3(char* str) {
    // Write your code here (you can change the next line):
    return -1;
}
