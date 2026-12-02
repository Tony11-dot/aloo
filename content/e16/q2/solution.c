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
    // There are only two alternating arrays of length n: 0101... and 1010...
    // Count the positions that differ from the one that starts with '0'.
    // Every other position differs from the one that starts with '1'.
    int flips_from_zero = 0;
    for (int i = 0; i < n; i++) {
        char expected = (i % 2 == 0) ? '0' : '1';
        if (arr[i] != expected) {
            flips_from_zero++;
        }
    }
    int flips_from_one = n - flips_from_zero;
    return flips_from_zero < flips_from_one ? flips_from_zero : flips_from_one;
}
