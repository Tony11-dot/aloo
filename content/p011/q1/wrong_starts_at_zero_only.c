#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minCostClimbingStairs(int cost[], int n);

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
    int* cost = read_arr(&n);
    if (!cost) return 1;
    printf("%d", minCostClimbingStairs(cost, n));
    free(cost);
    return 0;
}

int minCostClimbingStairs(int cost[], int n) {
    int twoBack = cost[0];   // cheapest total to have paid for step i-2 (standing on it)
    int oneBack = cost[0] + cost[1];   // ... and for step i-1
    for (int i = 2; i < n; i++) {
        int cheaperFrom = twoBack < oneBack ? twoBack : oneBack;
        int here = cost[i] + cheaperFrom;
        twoBack = oneBack;
        oneBack = here;
    }
    return twoBack < oneBack ? twoBack : oneBack;   // the top can be reached from either of the last two steps
}
