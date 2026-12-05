#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int eraseOverlapIntervals(int starts[], int ends[], int n);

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
    printf("%d", eraseOverlapIntervals(starts, ends, n));
    free(starts);
    free(ends);
    return 0;
}

// Insertion sort of the meetings by end time (each start moves together with its end).
void sortByEnd(int starts[], int ends[], int n) {
    for (int i = 1; i < n; i++) {
        int s = starts[i];
        int e = ends[i];
        int j = i - 1;
        while (j >= 0 && starts[j] > s) {
            starts[j + 1] = starts[j];
            ends[j + 1] = ends[j];
            j--;
        }
        starts[j + 1] = s;
        ends[j + 1] = e;
    }
}

int eraseOverlapIntervals(int starts[], int ends[], int n) {
    sortByEnd(starts, ends, n);
    int kept = 1;                   // the meeting that ends first is always safe to keep
    int lastEnd = ends[0];
    for (int i = 1; i < n; i++) {
        if (starts[i] >= lastEnd) { // does not overlap the last kept meeting
            kept++;
            lastEnd = ends[i];
        }
    }
    return n - kept;
}
