#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxProfit(int prices[], int n);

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
    int* prices = read_arr(&n);
    if (!prices) return 1;
    printf("%d", maxProfit(prices, n));
    free(prices);
    return 0;
}

int maxProfit(int prices[], int n) {
    int cheapest = prices[0];   // the lowest price seen so far
    int best = 0;
    for (int i = 1; i < n; i++) {
        if (prices[i] - cheapest > best) best = prices[i] - cheapest;   // sell today
        if (prices[i] < prices[i - 1]) cheapest = prices[i];
    }
    return best;
}
