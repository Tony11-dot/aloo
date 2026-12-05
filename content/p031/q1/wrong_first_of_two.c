#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int middleNode(int val[], int next[], int head);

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
    int* val = read_arr(&n);
    if (!val) return 1;
    int m;
    int* next = read_arr(&m);
    if (!next) return 1;
    int head;
    if (scanf("%d", &head) != 1) return 1;
    printf("%d", middleNode(val, next, head));
    free(val);
    free(next);
    return 0;
}

int middleNode(int val[], int next[], int head) {
    int slow = head;   // moves one node at a time
    int fast = head;   // moves two nodes at a time
    while (fast != -1 && next[fast] != -1 && next[next[fast]] != -1) {
        slow = next[slow];
        fast = next[next[fast]];
    }
    return val[slow];
}
