#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    // read the array (length and items)
    int n, k;
    if (scanf("%d", &n) != 1) {
        return 1;
    }
    int* arr = (int*) malloc(sizeof(int) * n);
    if (!arr) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            return 1;
        }
    }

    // read k
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }

    printf("%d", exam_q2(arr, n, k));
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int k) {
    // Binary search for the maximum: if arr[mid] < arr[mid + 1] we are still going up, so the maximum is to the right.
    int low = 0, high = n - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] < arr[mid + 1]) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    int first = arr[0];
    int top = arr[low];
    // In the full array the values go first, first+1, ..., top: the maximum is at index top - first.
    int max_index = top - first;
    if (k <= max_index) {
        return first + k;
    }
    // after the maximum the values go down by one at every step
    return top - (k - max_index - 1);
}
