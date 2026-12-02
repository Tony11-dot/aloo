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
    // seen[c] = how many times letter c appeared before the current index.
    // A new occurrence of c forms an equal pair with each of those earlier
    // occurrences, so it adds exactly seen[c] pairs. One pass: O(n).
    int seen[ALPHABET] = {0};
    int pairs = 0;
    for (int i = 0; i < n; i++) {
        int letter = arr[i] - 'a';
        if (seen[letter] > 0) {
            pairs++;
        }
        seen[letter]++;
    }
    return pairs;
}
