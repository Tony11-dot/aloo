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
    // The expression is a sum of signed terms, each term a product of digits.
    // total: the sum of the terms already completed,
    // sign:  +1 or -1, the sign in front of the current term,
    // term:  the product of the current term so far.
    int total = 0;
    int sign = 1;
    int term = arr[0] - '0';
    for (int i = 1; i < n; i += 2) {
        char op = arr[i];
        int digit = arr[i + 1] - '0';
        if (op == '*') {
            term *= digit;             // the current term goes on
        } else {
            total += sign * term;      // the current term is complete
            sign = (op == '+') ? 1 : -1;
            term = digit;              // a new term starts
        }
    }
    return total + sign * term;        // add the last term
}
