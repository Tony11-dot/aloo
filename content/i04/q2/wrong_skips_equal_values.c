#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void interview_q2(int arr[], int n, int result[]);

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
    int* result = malloc(n * sizeof(int));
    if (!result) {
        free(arr);
        return 1;
    }
    interview_q2(arr, n, result);
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d", result[i]);
    }
    free(arr);
    free(result);
    return 0;
}

void interview_q2(int arr[], int n, int result[]) {
    for (int i = 0; i < n; i++) {
        result[i] = 1;
        for (int j = 0; j < n; j++) {
            if (arr[j] != arr[i]) result[i] *= arr[j];   // skips every element equal in value, not just position i
        }
    }
}
