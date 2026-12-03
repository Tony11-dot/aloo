#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void midterm_quiz_q3(int arr[], int n);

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
    midterm_quiz_q3(arr, n);
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d", arr[i]);
    }
    free(arr);
    return 0;
}

void midterm_quiz_q3(int arr[], int n) {
    int left = arr[0];  // the ORIGINAL value of the element to the left of i
    for (int i = 0; i < n; i++) {
        int original = arr[i];
        int largest = original;
        int right = i < n - 1 ? arr[i + 1] : 0;
        int before = i > 0 ? left : 0;
        if (before > largest) {
            largest = before;
        }
        if (right > largest) {
            largest = right;
        }
        arr[i] = largest;
        left = original;
    }
}
