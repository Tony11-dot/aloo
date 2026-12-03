#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void midterm_quiz_q3(int arr[], int n, int k);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr+i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, k;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }
    midterm_quiz_q3(arr, n, k);
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d", arr[i]);
    }
    free(arr);
    return 0;
}

void midterm_quiz_q3(int arr[], int n, int k) {
    // Go from right to left: when arr[i] is rewritten, the elements
    // to its left still hold their original values.
    for (int i = n - 1; i >= 0; i--) {
        int start = i - k + 1;  // the window is arr[start..i]
        if (start < 0) {
            start = 0;
        }
        int largest = arr[i];
        for (int j = start; j < i; j++) {
            if (arr[j] > largest) {
                largest = arr[j];
            }
        }
        arr[i] = largest;
    }
}
