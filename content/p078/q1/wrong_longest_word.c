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
    int best = 0, bestLen = 0;
    for (int i = 0; i < n; i++) {
        int len = 0;
        while (strings[i][len] != '\0') len++;
        if (len > bestLen) { best = i; bestLen = len; }
    }
    return strings[best];
}
