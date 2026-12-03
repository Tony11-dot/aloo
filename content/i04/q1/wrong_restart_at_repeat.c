#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q1(char s[], int n);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    char* s = read_arr(&n);
    if (!s) return 1;
    printf("%d", interview_q1(s, n));
    free(s);
    return 0;
}

#define ALPHABET 26

int interview_q1(char s[], int n) {
    bool inWindow[ALPHABET] = {false};
    int windowStart = 0, best = 0;
    for (int i = 0; i < n; i++) {
        int c = s[i] - 'a';
        if (inWindow[c]) {               // throws the whole window away
            for (int k = 0; k < ALPHABET; k++) inWindow[k] = false;
            windowStart = i;
        }
        inWindow[c] = true;
        if (i - windowStart + 1 > best) best = i - windowStart + 1;
    }
    return best;
}
