#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 100

int calcWeight(char* str);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int q;
    if (scanf("%d", &q) != 1) return 1;
    for (int i = 0; i < q; i++) {
        char word[MAX_LEN + 1];
        if (scanf("%100s", word) != 1) return 1;
        printf("%d\n", calcWeight(word));
    }
    return 0;
}

int calcWeight(char* str) {
    int weight = 0;
    for (int i = 0; str[i] != '\0'; i++)
        weight += str[i] - 'a' + 1;       // 'a' -> 1, 'b' -> 2, ...
    return weight;
}
