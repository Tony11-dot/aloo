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

int exam_q3(char* s, char* t);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len_s, len_t;
    if (scanf("%d", &len_s) != 1) return 1;
    char* s = (char*) malloc(len_s + 1);
    if (!s || scanf("%s", s) != 1) return 1;
    if (scanf("%d", &len_t) != 1) return 1;
    char* t = (char*) malloc(len_t + 1);
    if (!t || scanf("%s", t) != 1) return 1;

    printf("%d", exam_q3(s, t));
    free(s);
    free(t);
    return 0;
}

int exam_q3(char* s, char* t) {
    // Write your code here (you can change the next line):
    return -1;
}
