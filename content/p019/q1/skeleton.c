#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void dailyTemperatures(int temps[], int answer[], int n);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr+i) != 1) {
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
    int* temps = read_arr(&n);
    if (!temps) return 1;
    int* answer = malloc((n) * sizeof(int));
    if (!answer) return 1;
    dailyTemperatures(temps, answer, n);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", answer[i]);
    }
    free(temps);
    free(answer);
    return 0;
}

void dailyTemperatures(int temps[], int answer[], int n) {
    // Write your code here:
}
