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
    // Two pointers: arr[left..right] is the current window and sum is its sum.
    // Each step adds arr[right]; while the window is too expensive we drop
    // elements from its left end. All the elements are positive, so dropping
    // an element always lowers the sum. Every index enters the window once and
    // leaves it at most once, so the total work is O(n).
    int best = 0;
    int sum = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        sum += arr[right];
        if (sum > k) {  // too expensive: start a new window at right
            sum = arr[right];
            left = right;
            if (sum > k) {
                sum = 0;
                left = right + 1;
            }
        }
        // The window may be empty (left == right + 1) when arr[right] > k.
        if (right - left + 1 > best) {
            best = right - left + 1;
        }
    }
    return best;
}
