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
    int start = 0;
    for (int i = 1; i <= n; i++) {
        if (i == n || arr[i] != arr[start]) {
            int len = i - start;
            if (len >= bestLen) {  // a tie moves to the later block
                bestLen = len;
                best = arr[start];
            }
            start = i;
        }
    }
    return best;
}
