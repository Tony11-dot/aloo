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

bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

int midterm_quiz_q2(char arr[], int n) {
    // Build the current number digit by digit (Horner's rule); a letter ends
    // it. A run may also end at the end of the array, so the last number is
    // added after the loop.
    int total = 0;
    int current = 0;
    for (int i = 0; i < n; i++) {
        if (is_digit(arr[i])) {
            current = current * BASE + (arr[i] - '0');
        } else {
            total += current;
            current = 0;
        }
    }
    return total + current;
}
