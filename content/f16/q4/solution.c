#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_N 8

int exam_q4(int array[], int n, int target);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, target;
    int array[MAX_N];
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_N) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &array[i]) != 1) return 1;
    }
    if (scanf("%d", &target) != 1) return 1;

    printf("%d", exam_q4(array, n, target));
    return 0;
}

#define NOT_POSSIBLE -1
#define MAX_USES 2

// true when every cell was used at least once
bool all_used(int used[], int n) {
    for (int i = 0; i < n; i++) {
        if (used[i] == 0) return false;
    }
    return true;
}

// Builds the groups one after the other and returns the least number of groups, or NOT_POSSIBLE.
// - sum: the sum of the current group so far; groups: the groups that are already complete.
// - A group takes its cells with non-decreasing indices from `start` on, so one group is not
//   built in many orders. A new group starts at `first`, the first cell of the previous group
//   (the groups are built ordered by their first cell, so they are not built in many orders either).
int build(int array[], int n, int target, int used[], int start, int sum, int groups, int first) {
    if (sum == target) {
        // The group is complete. If every number was used at least once, we are done.
        if (all_used(used, n)) return groups + 1;
        return build(array, n, target, used, first, 0, groups + 1, first);
    }
    int best = NOT_POSSIBLE;
    for (int i = start; i < n; i++) {
        // prune: a cell that is used twice already, or that overshoots the target, leads nowhere
        if (used[i] == MAX_USES || sum + array[i] > target) continue;
        used[i]++;
        int result = build(array, n, target, used, i, sum + array[i], groups, sum == 0 ? i : first);
        used[i]--;
        if (result != NOT_POSSIBLE && (best == NOT_POSSIBLE || result < best)) best = result;
    }
    return best;
}

int exam_q4(int array[], int n, int target) {
    int used[MAX_N] = {0};
    return build(array, n, target, used, 0, 0, 0, 0);
}
