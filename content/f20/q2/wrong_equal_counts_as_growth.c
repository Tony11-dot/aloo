#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int dist[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* dist = (int*) malloc(n * sizeof(int));
    if (!dist) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &dist[i]) != 1) return 1;
    }

    int index = exam_q2(dist, n);

    // Several indices can be correct, so the program checks your answer. It prints "OK" and the
    // number of correct indices when yours is one of them, and "WRONG" otherwise.
    int correct = 0;
    for (int i = 1; i < n; i++) {
        if (dist[i - 1] < dist[i]) correct++;
    }
    if (index >= 1 && index < n && dist[index - 1] < dist[index]) {
        printf("OK %d", correct);
    } else {
        printf("WRONG");
    }
    free(dist);
    return 0;
}

int exam_q2(int dist[], int n) {
    // Invariant: dist[lo] < dist[hi], so somewhere between lo and hi the distance grew.
    // It holds at the start because dist[0] < dist[n - 1].
    int lo = 0, hi = n - 1;
    while (hi - lo > 1) {
        int mid = (lo + hi) / 2;
        if (dist[lo] <= dist[mid]) {
            hi = mid;      // the pair (lo, mid) keeps the invariant
        } else {
            lo = mid;      // dist[mid] <= dist[lo] < dist[hi]: the pair (mid, hi) keeps it
        }
    }
    // Now hi = lo + 1 and dist[lo] < dist[hi]: a mistake at hi.
    return hi;
}
