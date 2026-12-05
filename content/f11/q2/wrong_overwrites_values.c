#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q2(int arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc((n + 1) * sizeof(int));
    int* copy = (int*) malloc((n + 1) * sizeof(int));
    if (!arr || !copy) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
        copy[i] = arr[i];
    }

    exam_q2(arr, n);

    // Several answers are correct, so the program checks yours: it must be zig-zag sorted
    // and hold exactly the same numbers as before. It prints "OK" and the numbers in
    // increasing order, or "WRONG".
    bool ok = true;
    for (int i = 0; i + 1 < n; i++) {
        if (i % 2 == 0 && arr[i] > arr[i + 1]) ok = false;
        if (i % 2 == 1 && arr[i] < arr[i + 1]) ok = false;
    }
    for (int i = 1; i < n; i++) {  // insertion sort of both arrays
        for (int a = arr[i], j = i - 1; j >= 0 && arr[j] > a; j--) { arr[j + 1] = arr[j]; arr[j] = a; }
        for (int a = copy[i], j = i - 1; j >= 0 && copy[j] > a; j--) { copy[j + 1] = copy[j]; copy[j] = a; }
    }
    for (int i = 0; i < n; i++) {
        if (arr[i] != copy[i]) ok = false;
    }
    if (ok) {
        printf("OK");
        for (int i = 0; i < n; i++) printf(" %d", copy[i]);
    } else {
        printf("WRONG");
    }
    free(arr);
    free(copy);
    return 0;
}

void swap(int* a, int* b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

void exam_q2(int arr[], int n) {
    // One pass: fix each neighbouring pair. A swap only moves a smaller value to an even
    // place, or a bigger value to an odd place, so the pair on its left stays correct.
    for (int i = 0; i + 1 < n; i++) {
        if (i % 2 == 0 && arr[i] >= arr[i + 1]) {
            arr[i + 1] = arr[i];
        } else if (i % 2 == 0 && arr[i] > arr[i + 1]) {
            swap(&arr[i], &arr[i + 1]);
        } else if (i % 2 == 1 && arr[i] < arr[i + 1]) {
            swap(&arr[i], &arr[i + 1]);
        }
    }
}
