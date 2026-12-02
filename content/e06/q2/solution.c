#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool midterm_quiz_q2(char arr[], int n);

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

    int t;
    if (scanf("%d", &t) != 1) {
        return 1;
    }
    for (int i = 0; i < t; i++) {
        int n;
        char* arr = read_arr(&n);
        if (!arr) return 1;
        if (i > 0) {
            printf(" ");
        }
        printf("%d", midterm_quiz_q2(arr, n));
        free(arr);
    }
    return 0;
}

#define MAX_LEN 1000

bool is_opening(char c) {
    return c == '(' || c == '[' || c == '{';
}

// The opening bracket that matches the closing bracket c.
char matching_opening(char c) {
    if (c == ')') {
        return '(';
    }
    if (c == ']') {
        return '[';
    }
    return '{';
}

bool midterm_quiz_q2(char arr[], int n) {
    // stack[0..top-1] holds the brackets that are still open; the most recently
    // opened one is stack[top - 1].
    char stack[MAX_LEN];
    int top = 0;
    for (int i = 0; i < n; i++) {
        if (is_opening(arr[i])) {
            stack[top] = arr[i];
            top++;
        } else {
            // A closing bracket must close the most recently opened bracket.
            if (top == 0 || stack[top - 1] != matching_opening(arr[i])) {
                return false;
            }
            top--;
        }
    }
    return top == 0;  // every opened bracket must have been closed
}
