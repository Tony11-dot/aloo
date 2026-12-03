#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n, int x);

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

    int n, x;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &x) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q3(arr, n, x));
    free(arr);
    return 0;
}

int distance(int a, int b) {
    return a > b ? a - b : b - a;
}

int midterm_quiz_q3(int arr[], int n, int x) {
    int best = arr[0];
    for (int i = 1; i < n; i++) {
        int d = distance(arr[i], x);
        int bestDist = distance(best, x);
        // closer, or equally close but smaller
        if (d < bestDist || (d == bestDist && arr[i] < best)) {
            best = arr[i];
        }
    }
    return best;
}
