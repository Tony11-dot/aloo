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
    int bestCount = n + 1;  // larger than any real count
    for (int i = 0; i < n; i++) {
        // how many times does arr[i] appear?
        int count = 0;
        for (int j = 0; j < n; j++) {
            if (arr[j] == arr[i]) {
                count++;
            }
        }
        // fewer appearances win; on a tie the smaller value wins
        if (count < bestCount || (count == bestCount && arr[i] < best)) {
            best = arr[i];
            bestCount = count;
        }
    }
    return best;
}
