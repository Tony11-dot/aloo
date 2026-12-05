#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(char* s[], int n);

// Given: the weight of a string (the sum of the ascii values of its characters).
// Used by main only; you may use it, but you may also write your own.
int weight_of(char* str) {
    int w = 0;
    while (*str) {
        w += *str;
        str++;
    }
    return w;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** s = (char**) malloc((n + 1) * sizeof(char*));
    char** original = (char**) malloc((n + 1) * sizeof(char*));
    int* original_weight = (int*) malloc((n + 1) * sizeof(int));
    if (!s || !original || !original_weight) return 1;
    for (int i = 0; i < n; i++) {
        int len;
        if (scanf("%d", &len) != 1) return 1;
        s[i] = (char*) malloc(len + 1);
        if (!s[i]) return 1;
        for (int j = 0; j < len; j++) {
            if (scanf(" %c", &s[i][j]) != 1) return 1;
        }
        s[i][len] = '\0';
        original[i] = s[i];
        original_weight[i] = weight_of(s[i]);
    }

    exam_q3(s, n);

    // The program checks the result: the same strings (each exactly once, unchanged) in
    // non-decreasing order of weight. It prints "OK" and the weights in order, or "WRONG".
    bool ok = true;
    bool* used = (bool*) malloc((n + 1) * sizeof(bool));
    for (int i = 0; i <= n; i++) used[i] = false;
    for (int i = 0; i < n && ok; i++) {
        int k = -1;
        for (int j = 0; j < n; j++) {
            if (!used[j] && original[j] == s[i]) { k = j; break; }
        }
        if (k < 0 || weight_of(s[i]) != original_weight[k]) { ok = false; break; }
        used[k] = true;
        if (i > 0 && weight_of(s[i - 1]) > weight_of(s[i])) ok = false;
    }
    if (ok) {
        printf("OK");
        for (int i = 0; i < n; i++) printf(" %d", weight_of(s[i]));
    } else {
        printf("WRONG");
    }
    for (int i = 0; i < n; i++) free(original[i]);
    free(s);
    free(original);
    free(original_weight);
    free(used);
    return 0;
}

#define MAX_WEIGHT 1270   // at most 10 characters of ascii value at most 127

int weight(char* str) {
    int w = 0;
    while (*str) {
        w += *str;
        str++;
    }
    return w;
}

void exam_q3(char* s[], int n) {
    // Counting-sort idea without extra memory: for every possible weight (a constant range),
    // move the strings of that weight to the front of the not-yet-placed part.
    int placed = 0;
    for (int w = 0; w <= MAX_WEIGHT; w++) {
        for (int i = placed; i < n; i++) {
            if (weight(s[i]) == MAX_WEIGHT - w) {
                char* temp = s[placed];
                s[placed] = s[i];
                s[i] = temp;
                placed++;
            }
        }
    }
}
