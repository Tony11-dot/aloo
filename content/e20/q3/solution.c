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

#define NOT_SEEN -1

int midterm_quiz_q3(int arr[], int n) {
    // balance(p) = (#1s) - (#0s) in the prefix arr[0..p-1]; it lies in -n..n.
    // arr[i..j] is balanced  <=>  balance(i) == balance(j+1).
    // So for every prefix length p we only need the FIRST prefix that had the
    // same balance: firstPrefix[b + n] = the smallest p with balance(p) == b.
    int size = 2 * n + 1;
    int* firstPrefix = malloc(size * sizeof(int));
    if (!firstPrefix) {
        return 0;
    }
    for (int b = 0; b < size; b++) {
        firstPrefix[b] = NOT_SEEN;
    }
    firstPrefix[n] = 0;   // the empty prefix has balance 0
    int balance = 0;
    int longest = 0;
    for (int p = 1; p <= n; p++) {
        balance += (arr[p - 1] == 1) ? 1 : -1;
        int index = balance + n;
        if (firstPrefix[index] == NOT_SEEN) {
            firstPrefix[index] = p;
        } else if (p - firstPrefix[index] > longest) {
            longest = p - firstPrefix[index];
        }
    }
    free(firstPrefix);
    return longest;
}
