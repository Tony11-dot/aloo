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

#define SEPARATOR '_'

int midterm_quiz_q2(char arr[], int n) {
    // current = length of the word we are inside so far (0 between words).
    // The maximum is updated on every letter, so a word at the very end of
    // the array (with no '_' after it) is counted as well.
    int longest = 0;
    int last_separator = 0;
    for (int i = 0; i <= n; i++) {
        if (i == n || arr[i] == SEPARATOR) {
            int length = i - last_separator - 1;
            if (length > longest) {
                longest = length;
            }
            last_separator = i;
        }
    }
    return longest;
}
