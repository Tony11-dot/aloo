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
    // Scan from right to left, remembering the maximum of the elements seen so
    // far (all of them lie to the right of arr[i]). arr[i] is a leader exactly
    // when it is strictly greater than that maximum.
    int leaders = 1;  // the last element is always a leader
    int max_right = arr[n - 1];
    for (int i = n - 2; i >= 0; i--) {
        if (arr[i] >= max_right) {
            leaders++;
            max_right = arr[i];
        }
    }
    return leaders;
}
