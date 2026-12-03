#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(int arr[], int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    // read the array (length and items)
    int n, k;
    if (scanf("%d", &n) != 1) {
        return 1;
    }
    int* arr = (int*)malloc(sizeof(int) * n);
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

    exam_q3(arr, n, k);
    // Elements with the same remainder may come in any order, so the program prints the remainders
    // of the final array, and the sum and the sum of squares of its elements (to check that you only rearranged them).
    long long sum = 0, squares = 0;
    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i] % k);
        sum += arr[i];
        squares += (long long)arr[i] * arr[i];
    }
    printf("| %lld %lld", sum, squares);
    free(arr);
    return 0;
}

void swap(int arr[], int i, int j) {
    int tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
}

void exam_q3(int arr[], int n, int k) {
    // arr[0..placed-1] already holds, in order, all the elements whose remainder is below r
    int placed = 0;
    for (int r = 0; r < 2 && r < k; r++) {
        // one pass: move every element with remainder r to the front of the unplaced part
        for (int j = placed; j < n; j++) {
            if (arr[j] % k == r) {
                swap(arr, placed, j);
                placed++;
            }
        }
    }
}
