#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countPrimes(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d", countPrimes(n));
    return 0;
}

#define LIMIT 2001

int countPrimes(int n) {
    bool composite[LIMIT] = {false};   // composite[i]: i was crossed out as a multiple
    int count = 0;
    for (int i = 2; i < n; i++) {
        if (composite[i]) continue;
        count++;                       // i was never crossed out, so it is prime
        for (int j = i * i; j < n - 1; j += i) composite[j] = true;
    }
    return count;
}
