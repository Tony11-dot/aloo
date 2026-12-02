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

#define SORTED -1

bool is_upper(char c) {
    return c >= 'A' && c <= 'Z';
}

// Position of a letter in the alphabet (0 for 'a' or 'A', ..., 25 for 'z' or 'Z').
int alphabet_position(char c) {
    return is_upper(c) ? c - 'A' : c - 'a';
}

int midterm_quiz_q2(char arr[], int n) {
    // Compare alphabet positions, not the characters themselves: every
    // uppercase letter is smaller than every lowercase one as a char.
    for (int i = 1; i < n; i++) {
        if (alphabet_position(arr[i]) <= alphabet_position(arr[i - 1])) {
            return i;  // the first place where the order breaks
        }
    }
    return SORTED;
}
