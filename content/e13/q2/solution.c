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
#define SEPARATOR '#'

int midterm_quiz_q2(char arr[], int n) {
    // balance[c] = (occurrences of c in the first word) - (occurrences in the second word).
    int balance[ALPHABET] = {0};
    int sign = 1;  // +1 while reading the first word, -1 after the separator
    for (int i = 0; i < n; i++) {
        if (arr[i] == SEPARATOR) {
            sign = -1;
        } else {
            balance[arr[i] - 'a'] += sign;
        }
    }
    // |balance[c]| copies of c have no partner in the other word, so they must be
    // deleted; every other letter can be kept. Anagrams <=> all balances are 0.
    int deletions = 0;
    for (int c = 0; c < ALPHABET; c++) {
        if (balance[c] > 0) {
            deletions += balance[c];
        } else {
            deletions -= balance[c];
        }
    }
    return deletions;
}
