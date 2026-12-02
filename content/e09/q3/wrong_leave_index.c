#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n, int k);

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

    int n, k;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q3(arr, n, k));
    free(arr);
    return 0;
}

int midterm_quiz_q3(int arr[], int n, int k) {
    // Sum the first window, then slide it one step at a time: arr[i] enters
    // and arr[i - k] leaves. Each step is O(1), so the whole run is O(n).
    int window = 0;
    for (int i = 0; i < k; i++) {
        window += arr[i];
    }
    int best = window;  // not 0: every window sum may be negative
    for (int i = k; i < n; i++) {
        window += arr[i] - arr[i - k + 1];
        if (window > best) {
            best = window;
        }
    }
    return best;
}
