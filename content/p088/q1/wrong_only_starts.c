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
    int cnt[1002] = {0};
    int best = 0;
    for (int i = 0; i < n; i++) {    // BUG: most intervals STARTING at one time, ignores overlap
        cnt[starts[i]]++;
        if (cnt[starts[i]] > best) best = cnt[starts[i]];
    }
    return best;
}
