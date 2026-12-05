#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(int** a, int k, int n, int* r);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int k, n;
    if (scanf("%d %d", &k, &n) != 2) return 1;
    int** a = (int**) malloc(k * sizeof(int*));
    if (!a) return 1;
    for (int i = 0; i < k; i++) {
        a[i] = (int*) malloc(n * sizeof(int));
        if (!a[i]) return 1;
        for (int j = 0; j < n; j++) {
            if (scanf("%d", &a[i][j]) != 1) return 1;
        }
    }
    int* r = (int*) malloc(k * sizeof(int));
    if (!r) return 1;

    exam_q3(a, k, n, r);

    for (int i = 0; i < k; i++) {
        printf(i == 0 ? "%d" : " %d", r[i]);
        free(a[i]);
    }
    free(a);
    free(r);
    return 0;
}

void exam_q3(int** a, int k, int n, int* r) {
    // Row 0 is a sorted row that was shifted cyclically. Binary search for the place where it
    // wraps around: the smallest number. It is the first one that is not larger than the last cell.
    int low = 0, high = n - 1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (a[0][mid] > a[0][high]) {
            low = mid + 1;       // the smallest is to the right of mid
        } else {
            high = mid;          // the smallest is at mid or to its left
        }
    }
    // The maximum is just before the smallest (cyclically).
    int max_index = (low + n - 1) % n;
    // Every row is shifted once more than the row above it, so its maximum is one cell to the right.
    for (int i = 0; i < k; i++) {
        r[i] = a[i][max_index];
        max_index = max_index + 1 < n ? max_index + 1 : n - 1;
    }
}
