#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int sum(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    while (scanf("%d", &n) == 1 && n >= 1)
        printf("%d\n", sum(n));
    return 0;
}

int sum(int n) {
    if (n == 1) return 1;         // the smallest sum
    return n + sum(n - 1);
}
