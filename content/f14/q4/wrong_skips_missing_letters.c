#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool exam_q4(char* word1, char* word2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n1, n2;
    if (scanf("%d %d", &n1, &n2) != 2) return 1;
    char* word1 = (char*) malloc(n1 + 1);
    char* word2 = (char*) malloc(n2 + 1);
    if (!word1 || !word2) return 1;
    if (scanf("%s", word1) != 1) return 1;
    if (scanf("%s", word2) != 1) return 1;

    bool result = exam_q4(word1, word2);
    printf("%s %d %d", result ? "true" : "false", n1, n2);
    free(word1);
    free(word2);
    return 0;
}

// Look for the letter c in word2; if found, cross it out (so it can not be used twice).
bool take_letter(char c, char* word2) {
    if (word2[0] == '\0') {
        return false;
    }
    if (word2[0] == c) {
        word2[0] = '-';
        return true;
    }
    return take_letter(c, word2 + 1);
}

bool exam_q4(char* word1, char* word2) {
    if (word1[0] == '\0') {
        return true;   // every letter of word1 found its own letter in word2
    }
    if (!take_letter(word1[0], word2)) {
        return exam_q4(word1 + 1, word2);
    }
    return exam_q4(word1 + 1, word2);
}
