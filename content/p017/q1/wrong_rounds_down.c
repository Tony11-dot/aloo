#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minEatingSpeed(int piles[], int n, int h);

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
    int* piles = read_arr(&n);
    if (!piles) return 1;
    int h;
    if (scanf("%d", &h) != 1) return 1;
    printf("%d", minEatingSpeed(piles, n, h));
    free(piles);
    return 0;
}

// Hours needed to finish all the piles at speed k.
int hoursNeeded(int piles[], int n, int k) {
    int hours = 0;
    for (int i = 0; i < n; i++) hours += piles[i] / k + (piles[i] % k > 1);   // rounded up
    return hours;
}

int minEatingSpeed(int piles[], int n, int h) {
    int hi = piles[0];
    for (int i = 1; i < n; i++) {
        if (piles[i] > hi) hi = piles[i];   // at this speed every pile takes one hour
    }
    int lo = 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (hoursNeeded(piles, n, mid) <= h) hi = mid;   // fast enough: try slower
        else lo = mid + 1;
    }
    return lo;
}
