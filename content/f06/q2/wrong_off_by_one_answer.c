#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n, int k);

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
    printf("%d", exam_q2(arr, n, k));
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int k) {
    // Before arr[i] exactly arr[i] - (i + 1) positive numbers are missing.
    // Find the first index whose missing-count reaches k: the k-th missing number lies before arr[low].
    int low = 0, high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] - (mid + 1) >= k) {
            high = mid;
        } else {
            low = mid + 1;
        }
    }
    // low elements of arr are smaller than the answer, so the answer is the k-th number after skipping them
    return low + k + 1;
}
