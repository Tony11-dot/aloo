#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q2(char arr[], int n, int k);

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

    int n, k;
    char* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q2(arr, n, k));
    free(arr);
    return 0;
}

int midterm_quiz_q2(char arr[], int n, int k) {
    // counts[i] = how many times the i-th letter of the alphabet appears
    int counts[26] = {0};
    for (int i = 0; i < n; i++) {
        counts[arr[i] - 'a']++;
    }
    int result = 0;
    for (int i = 0; i < 26; i++) {
        // letters that never appear have 0 occurrences, which is enough when k <= 0
        if (counts[i] > 0 && counts[i] >= k) {
            result++;
        }
    }
    return result;
}
