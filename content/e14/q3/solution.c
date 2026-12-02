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

// Returns how many elements of the sorted array are < x (or <= x when
// or_equal is true). Those elements form a prefix of the array, and binary
// search finds its length in O(log n).
int prefix_length(int arr[], int n, int x, bool or_equal) {
    int low = 0, high = n;  // the prefix length is somewhere in [low, high]
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] < x || (or_equal && arr[mid] == x)) {
            low = mid + 1;  // arr[mid] belongs to the prefix
        } else {
            high = mid;     // arr[mid] and everything after it do not
        }
    }
    return low;
}

int midterm_quiz_q3(int arr[], int n, int x) {
    // The copies of x sit between the elements < x and the elements > x:
    // occurrences = #(elements <= x) - #(elements < x). Two binary searches.
    return prefix_length(arr, n, x, true) - prefix_length(arr, n, x, false);
}
