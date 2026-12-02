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

int midterm_quiz_q2(char arr[], int n) {
    // Separate counters for lowercase and uppercase letters.
    int lower[ALPHABET] = {0};
    int upper[ALPHABET] = {0};
    for (int i = 0; i < n; i++) {
        if (arr[i] >= 'a' && arr[i] <= 'z') {
            lower[arr[i] - 'a']++;
        } else {
            upper[arr[i] - 'A']++;
        }
    }
    int twice = 0;
    for (int c = 0; c < ALPHABET; c++) {
        if (lower[c] == 2) {
            twice++;
        }
        if (upper[c] == 2) {
            twice++;
        }
    }
    return twice;
}
