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

int midterm_quiz_q3(int arr[], int n) {
    // The sums can reach 10^14 in absolute value, so they are long long.
    long long total = 0;
    for (int i = 0; i < n; i++) {
        total += arr[i];
    }
    // left = arr[0] + ... + arr[i-1]; the right side is whatever remains.
    long long left = 0;
    for (int i = 0; i < n; i++) {
        long long right = total - left - arr[i];
        if (left == right) {
            return i;  // the first one we meet is the smallest
        }
        left += arr[i];
    }
    return -1;
}
