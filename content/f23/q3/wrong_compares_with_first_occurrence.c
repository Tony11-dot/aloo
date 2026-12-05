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
    int last[LETTERS];                 // the index of the latest occurrence of each letter
    for (int c = 0; c < LETTERS; c++) {
        last[c] = -1;
    }

    int len = 0;
    while (str[len] != '\0') len++;

    int safety = len - 1;              // all letters different: (len - 1)-safe
    for (int i = 0; i < len; i++) {
        int c = str[i] - 'a';
        if (last[c] != -1) {
            int between = i - last[c] - 1;       // letters between two equal neighbours
            if (between < safety) safety = between;
        }
        if (last[c] == -1) last[c] = i;
    }
    return safety;
}
