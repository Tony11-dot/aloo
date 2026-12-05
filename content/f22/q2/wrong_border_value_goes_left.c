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
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;

        // The maximal descending run around mid is a reversed block (or one cell): [left, right].
        // Its values are all between arr[right] (the smallest) and arr[left] (the largest).
        int left = mid, right = mid;
        while (left > 0 && arr[left - 1] > arr[left]) left--;
        while (right < n - 1 && arr[right] > arr[right + 1]) right++;

        if (x <= arr[right]) {
            high = left - 1;           // x belongs to an earlier block
        } else if (x > arr[left]) {
            low = right + 1;           // x belongs to a later block
        } else {
            for (int i = left; i <= right; i++) {    // x can only be inside this block
                if (arr[i] == x) return i;
            }
            return -1;
        }
    }
    return -1;
}
