#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n, int x);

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

    int n, x;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &x) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q3(arr, n, x));
    free(arr);
    return 0;
}

// Returns the index of the first (or the last) occurrence of x, or -1 if there is none.
int find_edge(int arr[], int n, int x, bool last) {
    int low = 0, high = n - 1, found = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == x) {
            found = mid;
            if (last) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        } else if (arr[mid] < x) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return found;
}

int midterm_quiz_q3(int arr[], int n, int x) {
    return find_edge(arr, n, x, true) - find_edge(arr, n, x, false) + 1;
}
