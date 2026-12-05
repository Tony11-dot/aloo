#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int reverseKGroup(int next[], int head, int k);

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
    int* next = read_arr(&n);
    if (!next) return 1;
    int head, k;
    if (scanf("%d %d", &head, &k) != 2) return 1;
    printf("%d", reverseKGroup(next, head, k));
    for (int i = 0; i < n; i++) printf(" %d", next[i]);
    free(next);
    return 0;
}

int reverseKGroup(int next[], int head, int k) {
    // Write your code here (you can change the next line):
    return 0;
}
