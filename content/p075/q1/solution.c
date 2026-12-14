#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_WORD 10

char* randWord();

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    unsigned int seed;
    int k;
    if (scanf("%u %d", &seed, &k) != 2) return 1;
    srand(seed);
    int valid = 0, shortest = MAX_WORD + 1, longest = 0, seen[26] = {0};
    for (int i = 0; i < k; i++) {
        char* w = randWord();
        if (!w) {
            printf("randWord returned NULL");
            return 0;
        }
        int len = 0, ok = 1;
        while (len <= MAX_WORD && w[len] != '\0') {
            if (w[len] < 'a' || w[len] > 'z') ok = 0;
            else seen[w[len] - 'a'] = 1;
            len++;
        }
        if (len < 1 || len > MAX_WORD) ok = 0;
        if (ok) {
            valid++;
            if (len < shortest) shortest = len;
            if (len > longest) longest = len;
        }
        free(w);
    }
    int letters = 0;
    for (int c = 0; c < 26; c++) letters += seen[c];
    printf("valid words: %d of %d\nshortest: %d\nlongest: %d\nletters used: %d", valid, k, shortest, longest, letters);
    return 0;
}

char* randWord() {
    int len = 1 + rand() % MAX_WORD;          // 1 to 10 letters
    char* word = malloc((len + 1) * sizeof(char));   // + 1 for the '\0'
    if (!word) return NULL;
    for (int i = 0; i < len; i++)
        word[i] = 'a' + rand() % 26;
    word[len] = '\0';
    return word;
}
