#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int rob(int money[], int n);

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
    int* money = read_arr(&n);
    if (!money) return 1;
    printf("%d", rob(money, n));
    free(money);
    return 0;
}

int rob(int money[], int n) {
int* used = calloc(n, sizeof(int));
if (!used) return 0;
int total = 0;
while (1) {
    int best = -1;
    for (int i = 0; i < n; i++)
        if (!used[i] && (i == 0 || used[i - 1] != 1) && (i == n - 1 || used[i + 1] != 1) && (best < 0 || money[i] > money[best])) best = i;
    if (best < 0) break;
    total += money[best];
    used[best] = 1;
    if (best > 0 && !used[best - 1]) used[best - 1] = 2;
    if (best < n - 1 && !used[best + 1]) used[best + 1] = 2;
}
free(used);
return total;
}
