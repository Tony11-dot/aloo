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

#define NOT_A_MOUNTAIN -1

int midterm_quiz_q3(int arr[], int n) {
    // Climb while the array strictly increases, then walk down while it
    // strictly decreases. It is a mountain exactly when the climb stopped
    // strictly inside the array and the descent reached the last element.
    int i = 0;
    while (i + 1 < n && arr[i] < arr[i + 1]) {
        i++;
    }
    int peak = i;
    if (peak == 0 || peak == n - 1) {
        return NOT_A_MOUNTAIN;  // no increasing part or no decreasing part
    }
    while (i + 1 < n && arr[i] >= arr[i + 1]) {
        i++;
    }
    return (i == n - 1) ? peak : NOT_A_MOUNTAIN;
}
