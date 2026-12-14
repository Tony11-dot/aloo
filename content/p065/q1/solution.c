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
int skip = 0, take = 0;   // the best so far when the last house was skipped / taken
for (int i = 0; i < n; i++) {
    int newTake = skip + money[i];
    int newSkip = skip > take ? skip : take;
    take = newTake;
    skip = newSkip;
}
return skip > take ? skip : take;
}
