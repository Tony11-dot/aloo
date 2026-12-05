#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int happySteps(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d", happySteps(n));
    return 0;
}

// the sum of the squares of the digits of n
int digitSquares(int n) {
    int sum = 0;
    while (n > 9) {
        int digit = n % 10;
        sum += digit * digit;
        n /= 10;
    }
    return sum;
}

int happySteps(int n) {
    int seen[1000] = {0};   // seen[v]: the value v (< 1000) already appeared
    int steps = 0;
    while (n != 1) {
        if (n < 1000) {
            if (seen[n]) return -1;   // a value repeats: we are in a cycle
            seen[n] = 1;
        }
        n = digitSquares(n);
        steps++;
    }
    return steps;
}
