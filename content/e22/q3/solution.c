#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n, int m, int k);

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

    int n, m, k;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d %d", &m, &k) != 2) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q3(arr, n, m, k));
    free(arr);
    return 0;
}

int midterm_quiz_q3(int arr[], int n, int m, int k) {
    if (m <= 0 || m > n) {
        return 0;  // no window of that length exists
    }
    int count = 0;
    for (int start = 0; start + m <= n; start++) {
        int sum = 0;
        for (int i = start; i < start + m; i++) {
            sum += arr[i];
        }
        if (sum == k) {
            count++;
        }
    }
    return count;
}
