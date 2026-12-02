#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

char midterm_quiz_q2(char arr[], int n);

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
    printf("%c", midterm_quiz_q2(arr, n));
    free(arr);
    return 0;
}

#define ALPHABET 26
#define NOT_FOUND '-'

char midterm_quiz_q2(char arr[], int n) {
    // First pass: count every letter. Second pass: go over the array in order
    // (not over the alphabet!) and return the first letter whose count is 1.
    int count[ALPHABET] = {0};
    for (int i = 0; i < n; i++) {
        count[arr[i] - 'a']++;
    }
    for (int i = 0; i < n; i++) {
        if (count[arr[i] - 'a'] == 1) {
            return arr[i];
        }
    }
    return NOT_FOUND;
}
