#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int scoreSum(int ops[], int n);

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
    int* ops = read_arr(&n);
    if (!ops) return 1;
    printf("%d", scoreSum(ops, n));
    free(ops);
    return 0;
}

#define PLUS 2001
#define DOUBLE 2002
#define CANCEL 2003

int scoreSum(int ops[], int n) {
    int records[500];   // a stack of the valid records
    int top = 0;        // how many records the stack holds
    for (int i = 0; i < n; i++) {
        if (ops[i] == PLUS) {
            records[top] = records[top - 1] + records[top - 2];
            top++;
        } else if (ops[i] == DOUBLE) {
            records[top] = 2 * records[top - 1];
            top++;
        } else if (ops[i] == CANCEL) {
            records[top - 1] = 0;
        } else {
            records[top++] = ops[i];
        }
    }
    int sum = 0;
    for (int i = 0; i < top; i++) sum += records[i];
    return sum;
}
