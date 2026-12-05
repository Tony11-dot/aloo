#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(char* s, char* t);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int s_len, t_len;
    if (scanf("%d", &s_len) != 1) return 1;
    char* s = (char*) malloc(s_len + 1);
    if (!s || scanf("%s", s) != 1) return 1;
    if (scanf("%d", &t_len) != 1) return 1;
    char* t = (char*) malloc(t_len + 1);
    if (!t || scanf("%s", t) != 1) return 1;

    printf("%d", exam_q2(s, t));
    free(s);
    free(t);
    return 0;
}

int exam_q2(char* s, char* t) {
    // Write your code here (you can change the next line):
    return 0;
}
