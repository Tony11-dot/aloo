#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int arr[][2], int n, int* output);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int (*arr)[2] = (int (*)[2]) malloc(n * sizeof(int[2]));
    if (!arr) return 1;
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (scanf("%d %d", &arr[i][0], &arr[i][1]) != 2) return 1;
        total += arr[i][1] - arr[i][0] + 1;
    }
    // 'output' has enough room for every number of every interval
    int* output = (int*) malloc(total * sizeof(int));
    if (!output) return 1;

    int len = exam_q3(arr, n, output);

    printf("%d", len);
    for (int i = 0; i < len; i++) {
        printf(" %d", output[i]);
    }
    free(output);
    free(arr);
    return 0;
}

// Merge two sorted halves of rows (by start) into 'tmp' and copy back.
void merge_rows(int a[][2], int lo, int mid, int hi, int tmp[][2]) {
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        int from_left = a[i][0] <= a[j][0];
        int* src = from_left ? a[i++] : a[j++];
        tmp[k][0] = src[0];
        tmp[k][1] = src[1];
        k++;
    }
    while (i < mid) {
        tmp[k][0] = a[i][0];
        tmp[k++][1] = a[i++][1];
    }
    while (j < hi) {
        tmp[k][0] = a[j][0];
        tmp[k++][1] = a[j++][1];
    }
    for (k = lo; k < hi; k++) {
        a[k][0] = tmp[k][0];
        a[k][1] = tmp[k][1];
    }
}

// Sort the rows a[lo..hi) by their start (merge sort, O(n log n)).
void sort_rows(int a[][2], int lo, int hi, int tmp[][2]) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    sort_rows(a, lo, mid, tmp);
    sort_rows(a, mid, hi, tmp);
    merge_rows(a, lo, mid, hi, tmp);
}

int exam_q3(int arr[][2], int n, int* output) {
    int (*tmp)[2] = (int (*)[2]) malloc(n * sizeof(int[2]));
    if (!tmp) return 0;
    sort_rows(arr, 0, n, tmp);
    free(tmp);

    // Walk over the intervals by start; write only the numbers bigger than the last one written.
    int len = 0;
    for (int i = 0; i < n; i++) {
        int first = arr[i][0];
        if (len > 0 && first <= output[len - 1]) {
            first = output[len - 1] + 1;
        }
        for (int v = first; v <= arr[i][1]; v++) {
            output[len++] = v;
        }
    }
    return len;
}
