#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(char** words, int n);

//Do not change these functions
void free_string_arr(char** arr, int n) {
    for(int i = 0; i < n; ++i) {
        free(arr[i]);
    }
    free(arr);
}

bool read_string(char** s) {
    int len;
    if (scanf("%d", &len) != 1) {
        return false;
    }
    *s = malloc((len + 1) * sizeof(char));
    if (!*s) {
        return false;
    }
    if (scanf("%s", *s) != 1) {
        free(*s);
        return false;
    }
    return true;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** words = malloc(sizeof(char*) * n);
    if (!words) return 1;
    for (int i = 0; i < n; i++) {
        if (!read_string(words + i)) {
            free_string_arr(words, i);
            return 1;
        }
    }
    printf("%d", exam_q3(words, n));
    free_string_arr(words, n);
    return 0;
}

int exam_q3(char** words, int n) {
    int len = 0;
    while (1) {
        char c = words[0][len];
        if (c == '\0') {
            return len; // the first word ended: it is a prefix of all the others
        }
        for (int i = 1; i < n; i++) {
            // a word that ended has '\0' here, which differs from c
            if (words[i][len] != c) {
                return len + 1;
            }
        }
        len++;
    }
}
