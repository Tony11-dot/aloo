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

#define BASE 10

// Number of decimal digits of a positive integer.
int count_digits(int x) {
    int digits = 1;
    while (x >= BASE) {
        digits++;
        x /= BASE;
    }
    return digits;
}

int midterm_quiz_q2(char arr[], int n) {
    // Go over the array run by run. Every run costs one letter, plus the
    // digits of its length when that length is at least 2.
    int length = 0;
    int i = 0;
    while (i < n) {
        int run = 1;
        while (i + run < n && arr[i + run] == arr[i]) {
            run++;
        }
        length++;
        if (run > 1) {
            length += count_digits(run);
        }
        i += run;
    }
    return length;
}
