#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q2(char s[], int n);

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
    printf("%d", interview_q2(s, n));
    free(s);
    return 0;
}

int interview_q2(char s[], int n) {
    int best = 0;
    // left to right: a ')' with no '(' to match breaks the block (reset); equal counts close a valid block
    int open = 0, close = 0;
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') open++; else close++;
        if (open == close) {
            if (2 * close > best) best = 2 * close;
        } else if (close > open) {
            open = close = 0;
        }
    }
    // right to left: catches blocks like "(()" where extra '(' hide the match from the first scan
    open = close = 0;
    for (int i = n - 1; i >= 0; i--) {
        if (s[i] == '(') open++; else close++;
        if (open == close) {
            if (2 * open > best) best = 2 * open;
        } else if (open > close) {
            open = close = 0;
        }
    }
    return best;
}
