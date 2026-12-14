#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 100
#define MAX_WORDS 100

char* maxWeight(char* strings[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_WORDS) return 1;
    char* strings[MAX_WORDS];
    for (int i = 0; i < n; i++) {
        strings[i] = malloc(MAX_LEN + 1);
        if (!strings[i] || scanf("%100s", strings[i]) != 1) return 1;
    }
    char* heaviest = maxWeight(strings, n);
    printf("%s", heaviest ? heaviest : "(null)");
    for (int i = 0; i < n; i++) free(strings[i]);
    return 0;
}

char* maxWeight(char* strings[], int n) {
    int best = 0, bestWeight = -1;    // the heaviest word so far, and its weight
    for (int i = 0; i < n; i++) {
        int w = 0;                    // the weight of strings[i]: a -> 1, ..., z -> 26
        for (int j = 0; strings[i][j] != '\0'; j++)
            w += strings[i][j] - 'a' + 1;
        if (w > bestWeight) {         // '>' keeps the first of equal weights
            best = i;
            bestWeight = w;
        }
    }
    return strings[best];
}
