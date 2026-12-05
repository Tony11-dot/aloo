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
    int newHead = -1;    // the head of the whole result
    int prevTail = -1;   // the last node of the previous (already handled) group
    int cur = head;      // the first node of the group being handled
    while (cur != -1) {
        int probe = cur;         // walk k nodes to find out whether the group is complete
        int found = 0;
        while (probe != -1 && found < k) {
            probe = next[probe];
            found++;
        }
        if (found < k) {         // a short tail: leave it as it is
            if (prevTail == -1) newHead = cur;
            break;
        }
        int prev = probe;        // the reversed group will end by pointing at the node after it
        int node = cur;
        for (int i = 0; i < k; i++) {
            int after = next[node];
            next[node] = prev;   // turn the link around
            prev = node;
            node = after;
        }
        // `prev` is now the first node of the reversed group, `cur` its last node
        if (prevTail == -1) newHead = prev;
        else next[prevTail] = prev;
        prevTail = cur;
        cur = probe;
    }
    return newHead;
}
