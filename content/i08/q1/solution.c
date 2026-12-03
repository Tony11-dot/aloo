#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q1(int a[], int n, int b[], int m);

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

    int n, m;
    int* a = read_arr(&n);
    if (!a) return 1;
    int* b = read_arr(&m);
    if (!b) {
        free(a);
        return 1;
    }
    printf("%d", interview_q1(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

#define NEG_INF (-1000000000)
#define POS_INF 1000000000

int interview_q1(int a[], int n, int b[], int m) {
    // binary search on the shorter array: swap the roles so that a is the shorter one
    if (n > m) return interview_q1(b, m, a, n);

    int lowerHalf = (n + m + 1) / 2;   // size of the lower half (one extra value when n + m is odd)
    int lo = 0;
    int hi = n;
    while (lo <= hi) {
        int i = (lo + hi) / 2;          // a[0..i-1] is in the lower half
        int j = lowerHalf - i;          // b[0..j-1] is in the lower half
        int aLeft = i > 0 ? a[i - 1] : NEG_INF;
        int aRight = i < n ? a[i] : POS_INF;
        int bLeft = j > 0 ? b[j - 1] : NEG_INF;
        int bRight = j < m ? b[j] : POS_INF;
        if (aLeft > bRight) {
            hi = i - 1;                 // took too many values from a
        } else if (bLeft > aRight) {
            lo = i + 1;                 // took too few values from a
        } else {
            int lowerMax = aLeft > bLeft ? aLeft : bLeft;
            if ((n + m) % 2 == 1) return 2 * lowerMax;
            int upperMin = aRight < bRight ? aRight : bRight;
            return lowerMax + upperMin;
        }
    }
    return 0;   // not reached for sorted input
}
