#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q2(char arr[], int n);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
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
    char* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", midterm_quiz_q2(arr, n));
    free(arr);
    return 0;
}

int midterm_quiz_q2(char arr[], int n) {
    int valleys = 0;
    int start = 0;
    while (start < n) {
        // arr[start..end] is the block (maximal run of equal letters) that begins at start.
        int end = start;
        while (end + 1 < n && arr[end + 1] == arr[start]) {
            end++;
        }
        // A valley needs a strictly larger letter on both sides of its block.
        if (start > 0 && end < n - 1 && arr[start - 1] > arr[start] && arr[end + 1] > arr[start]) {
            valleys += end - start + 1;
        }
        start = end + 1;  // jump to the next block
    }
    return valleys;
}
