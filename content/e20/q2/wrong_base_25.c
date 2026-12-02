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
#define PAIRS (ALPHABET * ALPHABET)

int midterm_quiz_q2(char arr[], int n) {
    // The ordered pair of letters (x, y) is mapped to the index x * 26 + y,
    // like a two-digit number in base 26: every one of the 26 * 26 pairs
    // gets its own index in 0..675.
    bool seen[PAIRS] = {false};
    int distinct = 0;
    for (int i = 0; i + 1 < n; i++) {
        int index = (arr[i] - 'a') * (ALPHABET - 1) + (arr[i + 1] - 'a');
        if (!seen[index]) {
            seen[index] = true;
            distinct++;
        }
    }
    return distinct;
}
