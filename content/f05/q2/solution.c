#include <stdio.h>
#include <stdlib.h>
#define MAX_LEN 2000

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(char* s);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    char s[MAX_LEN + 1];
    if (scanf("%s", s) != 1) return 1;
    printf("%d", exam_q2(s));
    return 0;
}

int exam_q2(char* s) {
    int words = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        // a word starts at a character that is not '_' and is not preceded by a non-'_' character
        if (s[i] != '_' && (i == 0 || s[i - 1] == '_')) {
            words++;
        }
    }
    return words;
}
