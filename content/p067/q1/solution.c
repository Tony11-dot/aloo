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
int* best = malloc((amount + 1) * sizeof(int));   // best[a]: fewest coins for a, or -1
if (!best) return -1;
best[0] = 0;
for (int a = 1; a <= amount; a++) {
    best[a] = -1;
    for (int c = 0; c < n; c++)
        if (coins[c] <= a && best[a - coins[c]] >= 0 && (best[a] < 0 || best[a - coins[c]] + 1 < best[a]))
            best[a] = best[a - coins[c]] + 1;
}
int answer = best[amount];
free(best);
return answer;
}
