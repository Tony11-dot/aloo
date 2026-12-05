#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n, int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, x;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &x) != 1) return 1;

    printf("%d", exam_q2(arr, n, x));
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int x) {
    // Gallop: double the index while the value there is still larger than x.
    // The first index `hi` with arr[hi] <= x is at most about twice the count of positive numbers.
    int hi = 1;
    while (hi < n && arr[hi] > x) {
        hi *= 2;
    }
    // Everything before hi / 2 is larger than x, so x can only be in [hi / 2, hi].
    int lo = hi / 2 + 1;
    if (hi > n - 1) hi = n - 1;

    // Binary search in a descending range.
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == x) return mid;
        if (arr[mid] > x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
