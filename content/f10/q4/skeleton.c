#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_WORD 20

// Given: is this word exactly "Boom!"? Do not change it.
bool is_boom(char* word) {
    char boom[] = "Boom!";
    int i = 0;
    while (boom[i] != '\0' && word[i] == boom[i]) {
        i++;
    }
    return boom[i] == '\0' && word[i] == '\0';
}

int exam_q4(char* players[], char* words[], int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, k;
    if (scanf("%d", &n) != 1) return 1;
    char** players = (char**) malloc(n * sizeof(char*));
    if (!players) return 1;
    for (int i = 0; i < n; i++) {
        players[i] = (char*) malloc(MAX_WORD + 1);
        if (!players[i] || scanf("%s", players[i]) != 1) return 1;
    }
    if (scanf("%d", &k) != 1) return 1;
    char** words = (char**) malloc(k * sizeof(char*));
    if (!words) return 1;
    for (int i = 0; i < k; i++) {
        words[i] = (char*) malloc(MAX_WORD + 1);
        if (!words[i] || scanf("%s", words[i]) != 1) return 1;
    }

    printf("%d", exam_q4(players, words, n, k));

    for (int i = 0; i < n; i++) free(players[i]);
    for (int i = 0; i < k; i++) free(words[i]);
    free(players);
    free(words);
    return 0;
}

int exam_q4(char* players[], char* words[], int n, int k) {
    // Write your code here (you can change the next line):
    return 0;
}
