#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxOverlap(int starts[], int ends[], int n);

// Do not change read_intervals!!!
bool read_intervals(int* n, int** starts, int** ends) {
    if (scanf("%d", n) != 1) return false;
    *starts = malloc((*n) * sizeof(int));
    *ends = malloc((*n) * sizeof(int));
    if (!*starts || !*ends) return false;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d %d", (*starts) + i, (*ends) + i) != 2) return false;
    }
    return true;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    int* starts;
    int* ends;
    if (!read_intervals(&n, &starts, &ends)) return 1;
    printf("%d", maxOverlap(starts, ends, n));
    free(starts);
    free(ends);
    return 0;
}

int maxOverlap(int starts[], int ends[], int n) {
    int diff[1002] = {0};
    for (int i = 0; i < n; i++) {
        diff[starts[i]]++;   // one more active from this time on
        diff[ends[i]]--;     // one fewer from the end (half-open [start, end))
    }
    int cur = 0, best = 0;
    for (int t = 0; t <= 1000; t++) {
        cur += diff[t];
        if (cur > best) best = cur;
    }
    return best;
}
