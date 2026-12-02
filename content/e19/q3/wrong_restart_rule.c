#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n);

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

    int n;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", midterm_quiz_q3(arr, n));
    free(arr);
    return 0;
}

int maxOf(int a, int b) {
    return a > b ? a : b;
}

int midterm_quiz_q3(int arr[], int n) {
    // bestEndingHere = the maximum sum of a subarray that ends exactly at
    // index i: either arr[i] alone, or arr[i] appended to the best subarray
    // that ends at i-1. The answer is the best of these over all i.
    int bestEndingHere = arr[0];
    int best = arr[0];
    for (int i = 1; i < n; i++) {
        bestEndingHere = (arr[i] > bestEndingHere) ? arr[i] : bestEndingHere + arr[i];
        best = maxOf(best, bestEndingHere);
    }
    return best;
}
