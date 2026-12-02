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

#define NO_MAJORITY -1

int midterm_quiz_q3(int arr[], int n) {
    // Voting (Boyer-Moore), O(n) time and O(1) memory: cancel each copy of
    // the current candidate against a different element. A majority element
    // has more copies than all the other elements together, so it is the
    // candidate that survives.
    int candidate = arr[0];
    int votes = 0;
    for (int i = 0; i < n; i++) {
        if (votes == 0) {
            candidate = arr[i];
        }
        votes += (arr[i] == candidate) ? 1 : -1;
    }
    // If there is no majority the survivor is meaningless, so verify it.
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] == candidate) {
            count++;
        }
    }
    return (2 * count >= n) ? candidate : NO_MAJORITY;
}
