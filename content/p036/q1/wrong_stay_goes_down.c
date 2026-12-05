#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int stepsToRoot(char logs[], int n);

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
    char* logs = read_arr(&n);
    if (!logs) return 1;
    printf("%d", stepsToRoot(logs, n));
    free(logs);
    return 0;
}

int stepsToRoot(char logs[], int n) {
    int depth = 0;   // how many folders below the root we are
    for (int i = 0; i < n; i++) {
        if (logs[i] == 'd' || logs[i] == 's') depth++;
        else if (logs[i] == 'u' && depth > 0) depth--;   // the root has no parent
    }
    return depth;
}
