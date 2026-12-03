#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int arr[], int n, int target);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    int target;
    if (scanf("%d", &target) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", exam_q4(arr, n, target));
    free(arr);
    return 0;
}

// Decide, for each element from index i on, whether it joins the subset; count the subsets that sum to target.
int count_from(int arr[], int n, int i, int remaining) {
    if (i == n) {
        return remaining == 0 ? 1 : 0;
    }
    int without = count_from(arr, n, i + 1, remaining);
    int with = count_from(arr, n, i + 1, remaining - arr[i]);
    return without + with;
}

int exam_q4(int arr[], int n, int target) {
    return count_from(arr, n, 0, target) - (target == 0 ? 1 : 0);
}
