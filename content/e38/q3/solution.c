#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"

void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mt_q3(int arr[], int n);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;

    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr + i) != 1) {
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
    int* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", mt_q3(arr, n));
    free(arr);
    return 0;
}

int mt_q3(int arr[], int n) {
    int best = arr[0];
    int bestLen = 0;
    int start = 0;  // where the current block starts
    for (int i = 1; i <= n; i++) {
        // the current block ends when the value changes or the array ends
        if (i == n || arr[i] != arr[start]) {
            int len = i - start;
            if (len > bestLen) {  // strictly longer, so the earlier block wins a tie
                bestLen = len;
                best = arr[start];
            }
            start = i;
        }
    }
    return best;
}
