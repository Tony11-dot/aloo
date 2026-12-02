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
    // One pass. largest = the maximum so far; second = the largest value that is
    // STRICTLY smaller than it. Both start from arr[0] (no "magic" initial value
    // like 0, which breaks on negative arrays), and found_second tells whether
    // a smaller value has been seen yet.
    int largest = arr[0];
    int second = arr[0];
    bool found_second = false;
    for (int i = 1; i < n; i++) {
        if (arr[i] >= largest) {
            second = largest;  // the old maximum is now the runner-up
            largest = arr[i];
            found_second = true;
        } else if (arr[i] < largest && (!found_second || arr[i] > second)) {
            second = arr[i];
            found_second = true;
        }
        // arr[i] == largest changes nothing: values must be distinct
    }
    return found_second ? second : largest;
}
