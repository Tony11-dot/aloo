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

#define ALPHABET 26
#define NOT_SEEN -1

int midterm_quiz_q2(char arr[], int n) {
    // Sliding window: arr[start..i] is the longest unique block ending at i.
    // last[c] = the last index where letter c was seen so far (or NOT_SEEN).
    int last[ALPHABET];
    for (int c = 0; c < ALPHABET; c++) {
        last[c] = NOT_SEEN;
    }
    int start = 0;
    int longest = 0;
    for (int i = 0; i < n; i++) {
        int c = arr[i] - 'a';
        if (last[c] != NOT_SEEN) {
            // arr[i] already appears in the window: the window must start
            // right after that earlier copy.
            start = last[c] + 1;
        }
        last[c] = i;
        if (i - start + 1 > longest) {
            longest = i - start + 1;
        }
    }
    return longest;
}
