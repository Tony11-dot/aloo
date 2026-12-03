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
    // seen_lower[i] / seen_upper[i]: the i-th letter appears in lowercase / uppercase
    bool seen_lower[26] = {false};
    bool seen_upper[26] = {false};
    for (int i = 0; i < n; i++) {
        if (arr[i] >= 'a' && arr[i] <= 'z') {
            seen_lower[arr[i] - 'a'] = true;
        } else {
            seen_upper[arr[i] - 'A'] = true;
        }
    }
    int result = 0;
    for (int i = 0; i < n; i++) {
        int letter = (arr[i] >= 'a' && arr[i] <= 'z') ? arr[i] - 'a' : arr[i] - 'A';
        if (seen_lower[letter] && seen_upper[letter]) {
            result++;
        }
    }
    return result;
}
