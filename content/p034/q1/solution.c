#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countOnes(int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d", countOnes(x));
    return 0;
}

int countOnes(int x) {
    int count = 0;
    while (x != 0) {
        x &= x - 1;   // clears the lowest 1 bit
        count++;
    }
    return count;
}
