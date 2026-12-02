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
    // Scan the days in order, remembering the cheapest price seen so far:
    // the best sale on day j is to buy at that minimum.
    int min_price = arr[0];
    int best = 0;  // no trade at all gives 0
    for (int j = 1; j < n; j++) {
        if (arr[j] - arr[j - 1] > best) {
            best = arr[j] - arr[j - 1];
        }
        if (arr[j] < min_price) {
            min_price = arr[j];
        }
    }
    return best;
}
