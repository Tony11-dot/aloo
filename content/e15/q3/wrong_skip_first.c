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
    // One pass with a running sum of the elements BEFORE index i.
    // Up to 2000 values of size 10^9 add up to 2 * 10^12, far beyond int,
    // so the sum is kept in a long long.
    long long sum_before = arr[0];
    int count = 0;
    for (int i = 1; i < n; i++) {
        if (arr[i] == sum_before) {
            count++;
        }
        sum_before += arr[i];  // only now does arr[i] join the prefix
    }
    return count;
}
