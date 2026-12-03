#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void interview_q1(int arr[], int n, int target, int result[2]);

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

    int n, target;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &target) != 1) {
        free(arr);
        return 1;
    }
    int result[2];
    interview_q1(arr, n, target, result);
    printf("%d %d", result[0], result[1]);
    free(arr);
    return 0;
}

#define MAX_VALUE 1000

void interview_q1(int arr[], int n, int target, int result[2]) {
    int seen[2 * MAX_VALUE + 1] = {0};
    for (int j = 0; j < n; j++) {
        seen[arr[j] + MAX_VALUE] = j + 1;   // stored before the lookup: an element can pair with itself
        int need = target - arr[j];
        if (need >= -MAX_VALUE && need <= MAX_VALUE && seen[need + MAX_VALUE] != 0) {
            result[0] = seen[need + MAX_VALUE] - 1;
            result[1] = j;
            if (result[0] > result[1]) { int t = result[0]; result[0] = result[1]; result[1] = t; }
            return;
        }
    }
}
