#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q1(int start[], int end[], int n, int outStart[], int outEnd[]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* start = malloc(n * sizeof(int));
    int* end = malloc(n * sizeof(int));
    int* outStart = malloc(n * sizeof(int));
    int* outEnd = malloc(n * sizeof(int));
    if (!start || !end || !outStart || !outEnd) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d %d", start + i, end + i) != 2) return 1;
    }
    int count = interview_q1(start, end, n, outStart, outEnd);
    for (int i = 0; i < count; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d %d", outStart[i], outEnd[i]);
    }
    free(start);
    free(end);
    free(outStart);
    free(outEnd);
    return 0;
}

#define MAX_VALUE 1000

int interview_q1(int start[], int end[], int n, int outStart[], int outEnd[]) {
    // furthestEnd[s] = the largest end among the intervals that start at s, or -1
    int furthestEnd[MAX_VALUE + 1];
    for (int v = 0; v <= MAX_VALUE; v++) furthestEnd[v] = -1;
    for (int i = 0; i < n; i++) {
        if (end[i] > furthestEnd[start[i]]) furthestEnd[start[i]] = end[i];
    }

    // sweep the starts in increasing order, growing the current merged interval
    int count = 0;
    bool open = false;
    int curStart = 0, curEnd = 0;
    for (int v = 0; v <= MAX_VALUE; v++) {
        if (furthestEnd[v] < 0) continue;
        if (open && v <= curEnd) {
            if (furthestEnd[v] > curEnd) curEnd = furthestEnd[v];
        } else {
            if (open) {
                outStart[count] = curStart;
                outEnd[count] = curEnd;
                count++;
            }
            curStart = v;
            curEnd = furthestEnd[v];
            open = true;
        }
    }
    if (open) {
        outStart[count] = curStart;
        outEnd[count] = curEnd;
        count++;
    }
    return count;
}
