#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int array[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* array = (int*) malloc(n * sizeof(int));
    if (!array) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &array[i]) != 1) return 1;
    }

    printf("%d", exam_q3(array, n));
    free(array);
    return 0;
}

// Time Θ(n), extra space Θ(1).
int exam_q3(int array[], int n) {
    // The end of the subarray: the last cell that is smaller than something to its left.
    int end = -1;
    int max_so_far = array[0];
    for (int i = 1; i < n; i++) {
        if (array[i] < max_so_far) {
            end = i;
        } else {
            max_so_far = array[i];
        }
    }
    // The start: the first cell that is larger than something to its right
    // (scan from the right, and keep the last such cell we meet).
    int start = -1;
    int min_so_far = array[n - 1];
    for (int i = n - 1; i >= 0; i--) {
        if (i + 1 < n && array[i] > array[i + 1]) {
            start = i;
        } else {
            min_so_far = array[i];
        }
    }
    // start == -1 means that nothing is out of order: the array is already sorted.
    return start == -1 ? 0 : end - start + 1;
}
