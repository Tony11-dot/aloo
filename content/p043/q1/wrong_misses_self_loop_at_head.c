#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int cycleStart(int next[], int head);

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
    printf("%d", cycleStart(next, head));
    free(next);
    return 0;
}

int cycleStart(int next[], int head) {
    int slow = head;   // one step at a time
    int fast = head;   // two steps at a time
    while (fast != -1 && next[fast] != -1 && next[head] != head) {
        slow = next[slow];
        fast = next[next[fast]];
        if (slow == fast) {          // they met inside the cycle
            slow = head;             // from the head and from the meeting point, one step each,
            while (slow != fast) {   // the two pointers meet exactly where the cycle begins
                slow = next[slow];
                fast = next[fast];
            }
            return slow;
        }
    }
    return -1;   // the fast pointer reached the end: no cycle
}
