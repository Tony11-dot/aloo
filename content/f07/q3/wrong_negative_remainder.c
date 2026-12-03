#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int arr[], int n, int k);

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

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    int k;
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", exam_q3(arr, n, k));
    free(arr);
    return 0;
}

int exam_q3(int arr[], int n, int k) {
    // seen[r] = how many prefixes (including the empty one) have remainder r when divided by k
    int* seen = malloc(k * sizeof(int));
    if (!seen) {
        return 0;
    }
    for (int r = 0; r < k; r++) {
        seen[r] = 0;
    }
    seen[0] = 1; // the empty prefix
    int prefix = 0;
    int result = 0;
    for (int i = 0; i < n; i++) {
        prefix += arr[i];
        int r = prefix % k < 0 ? -(prefix % k) : prefix % k; // a remainder in [0, k-1], also for negative sums
        // a subarray ending here is divisible by k iff it starts after a prefix with the same remainder
        result += seen[r];
        seen[r]++;
    }
    free(seen);
    return result;
}
