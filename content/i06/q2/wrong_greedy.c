#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q2(int coins[], int n, int amount);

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

    int n, amount;
    int* coins = read_arr(&n);
    if (!coins) return 1;
    if (scanf("%d", &amount) != 1) {
        free(coins);
        return 1;
    }
    printf("%d", interview_q2(coins, n, amount));
    free(coins);
    return 0;
}

#define MAX_AMOUNT 1000

int interview_q2(int coins[], int n, int amount) {
    int count = 0;
    while (amount > 0) {
        int best = 0;                      // the largest coin that fits
        for (int i = 0; i < n; i++) {
            if (coins[i] <= amount && coins[i] > best) best = coins[i];
        }
        if (best == 0) return -1;
        amount -= best;
        count++;
    }
    return count;
}
