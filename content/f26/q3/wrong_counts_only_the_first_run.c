#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define LETTERS 26

int exam_q3(char* str1, char* str2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len1, len2;
    if (scanf("%d", &len1) != 1) return 1;
    char* str1 = (char*) malloc(len1 + 1);
    if (!str1 || scanf("%s", str1) != 1) return 1;
    if (scanf("%d", &len2) != 1) return 1;
    char* str2 = (char*) malloc(len2 + 1);
    if (!str2 || scanf("%s", str2) != 1) return 1;

    printf("%d", exam_q3(str1, str2));
    free(str1);
    free(str2);
    return 0;
}

int exam_q3(char* str1, char* str2) {
    bool banned[LETTERS] = {false};                 // the letters of str2
    for (int i = 0; str2[i] != '\0'; i++) {
        banned[str2[i] - 'a'] = true;
    }

    int best = 0;
    int run = 0;                                    // the length of the current slim run
    for (int i = 0; str1[i] != '\0'; i++) {
        if (banned[str1[i] - 'a']) {
            run = 0;                                // a banned letter ends the run
        } else {
            run++;
            if (run > best && best == 0) best = run;
        }
    }
    return best;
}
