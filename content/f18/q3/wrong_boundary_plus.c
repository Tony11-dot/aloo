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

// Time Θ(n), extra space Θ(1).
void exam_q3(char* s) {
    int read = 0, write = 0;   // write <= read all the time, so we never overwrite what we did not read
    while (s[read] != '\0') {
        // copy a word and remember its length
        int word_length = 0;
        while (s[read] != '\0' && s[read] != '$') {
            s[write++] = s[read++];
            word_length++;
        }
        // count the dollars after the word
        int dollars = 0;
        while (s[read] == '$') {
            read++;
            dollars++;
        }
        // a run of dollars becomes one character
        if (dollars == 1) {
            s[write++] = '$';
        } else if (dollars >= word_length) {
            s[write++] = '+';
        } else if (dollars > 1) {
            s[write++] = '*';
        }
    }
    // the string got shorter: move the '\0'
    s[write] = '\0';
}
