#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool exam_q2(int arr[], int n, int min, int max);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, min, max;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d %d", &min, &max) != 2) return 1;

    printf("%s %d %d", exam_q2(arr, n, min, max) ? "true" : "false", min, max);
    free(arr);
    return 0;
}

#define NOT_FOUND -1

// Binary search: the index of x in arr (strictly increasing), or NOT_FOUND.
int binary_search(int arr[], int n, int x) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (arr[mid] == x) return mid;
        if (arr[mid] > x) high = mid - 1;
        else low = mid + 1;
    }
    return NOT_FOUND;
}

bool exam_q2(int arr[], int n, int min, int max) {
    int max_index = binary_search(arr, n, max);
    if (max_index == NOT_FOUND) return false;
    int min_index = binary_search(arr, n, min);
    if (min_index == NOT_FOUND) return false;
    // The array is strictly increasing with integers. If min and max are both in it, all the numbers
    // between them are in it exactly when there are max - min + 1 cells from min to max.
    return max - min + 1 == max_index - min_index;
}
