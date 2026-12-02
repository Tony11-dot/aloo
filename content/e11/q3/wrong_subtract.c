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

// Direction of the step from a to b: 1 (up), -1 (down) or 0 (equal).
// Compare instead of subtracting: b - a might not fit in an int.
int direction(int a, int b) {
    int diff = b - a;
    if (diff > 0) {
        return 1;
    }
    if (diff < 0) {
        return -1;
    }
    return 0;
}

int midterm_quiz_q3(int arr[], int n) {
    // current = length of the longest zigzag that ends at index i.
    int best = 1;
    int current = 1;
    int previous = 0;  // direction of the previous step (0 before the first one)
    for (int i = 1; i < n; i++) {
        int step = direction(arr[i - 1], arr[i]);
        if (step == 0) {
            current = 1;           // equal neighbours: start over from arr[i]
        } else if (step == -previous) {
            current++;             // the step alternates: extend the zigzag
        } else {
            current = 2;           // arr[i - 1], arr[i] start a new zigzag
        }
        previous = step;
        if (current > best) {
            best = current;
        }
    }
    return best;
}
