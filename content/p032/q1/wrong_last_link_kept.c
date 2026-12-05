#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int reverseList(int next[], int head);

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
    int head;
    if (scanf("%d", &head) != 1) return 1;
    printf("%d", reverseList(next, head));
    for (int i = 0; i < n; i++) printf(" %d", next[i]);
    free(next);
    return 0;
}

int reverseList(int next[], int head) {
    int prev = -1;       // the node that must become the successor of the current one
    int cur = head;
    while (cur != -1 && next[cur] != -1) {
        int after = next[cur];   // remember the old successor
        next[cur] = prev;        // turn the link around
        prev = cur;
        cur = after;
    }
    return prev;   // the old tail
}
