#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int startStation(int gas[], int cost[], int n);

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
    int* gas = read_arr(&n);
    if (!gas) return 1;
    int m;
    int* cost = read_arr(&m);
    if (!cost) return 1;
    printf("%d", startStation(gas, cost, n));
    free(gas);
    free(cost);
    return 0;
}

int startStation(int gas[], int cost[], int n) {
    int total = 0;   // total fuel minus total cost over the whole lap
    int tank = 0;    // fuel left since the current candidate start
    int start = 0;   // the current candidate
    for (int i = 0; i < n; i++) {
        int gain = gas[i] - cost[i];
        total += gain;
        tank += gain;
        if (tank <= 0) {       // we cannot reach station i + 1 from this candidate (nor from any start in between)
            start = i + 1;
            tank = 0;
        }
    }
    return total >= 0 ? start : -1;
}
