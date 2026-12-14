#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int coinChange(int coins[], int n, int amount);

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
    int* coins = read_arr(&n);
    if (!coins) return 1;
    int amount;
    if (scanf("%d", &amount) != 1) return 1;
    printf("%d", coinChange(coins, n, amount));
    free(coins);
    return 0;
}

int coinChange(int coins[], int n, int amount) {
int left = amount, count = 0;
while (left > 0) {
    int pick = -1;
    for (int c = 0; c < n; c++) if (coins[c] <= left && (pick < 0 || coins[c] > coins[pick])) pick = c;
    if (pick < 0) return -1;
    left -= coins[pick];
    count++;
}
return count;
}
