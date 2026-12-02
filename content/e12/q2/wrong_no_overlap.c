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

// Returns the position of a letter in the alphabet, ignoring case:
// 0 for 'a' or 'A', 1 for 'b' or 'B', ..., 25 for 'z' or 'Z'.
int letter_position(char c) {
    if (c >= 'a' && c <= 'z') {
        return c - 'a';
    }
    return c - 'A';
}

int midterm_quiz_q2(char arr[], int n) {
    // Compare alphabet positions rather than raw chars, so that 'a', 'B', 'c'
    // is a step too. Every start index is checked, so steps may overlap.
    int count = 0;
    for (int i = 0; i + 2 < n; i++) {
        int first = letter_position(arr[i]);
        if (letter_position(arr[i + 1]) == first + 1 && letter_position(arr[i + 2]) == first + 2) {
            count++;
            i += 2;  // skip the letters of this step
        }
    }
    return count;
}
