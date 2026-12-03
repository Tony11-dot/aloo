#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"

void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mt_q1(char arr[], int n);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr + i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

// Uncomment the first line in main if you don't know the answer.
// Otherwise, do not change main!!!
int main() {
    // printIDontKnow();
    int n;
    char* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", mt_q1(arr, n));
    free(arr);
    return 0;
}

int mt_q1(char arr[], int n) {
    // first pass: how many different letters appear in arr?
    bool inArr[26] = {false};
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (!inArr[arr[i] - 'a']) {
            inArr[arr[i] - 'a'] = true;
            total++;
        }
    }
    // second pass: stop at the element that completes the set of letters
    bool met[26] = {false};
    int metCount = 0;
    for (int k = 0; k < n; k++) {
        if (!met[arr[k] - 'a']) {
            met[arr[k] - 'a'] = true;
            metCount++;
            if (metCount == total) {
                return k + 1;  // the prefix has k + 1 elements
            }
        }
    }
    return n;
}
