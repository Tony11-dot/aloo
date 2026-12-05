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

// Set the first n flags to false (recursion instead of a loop).
void clear_flags(bool* out, int n) {
    if (n == 0) return;
    out[n - 1] = false;
    clear_flags(out, n - 1);
}

// Index of the first player at or after 'from' who is still in the game, or -1.
int first_in(bool* out, int n, int from) {
    if (from >= n) return -1;
    if (!out[from]) return from;
    return first_in(out, n, from + 1);
}

// 'player' receives word number 'word'; 'left' players are still in the game.
int play(char* words[], int n, int k, bool* out, int player, int word, int left) {
    if (left == 1) {
        return first_in(out, n, 0);
    }
    if (left == 0) {
        return 0;
    }
    if (out[player]) {
        // players who left the game are skipped; they get no word
        return play(words, n, k, out, (player + 1) % n, word, left);
    }
    bool boom = is_boom(words[word]) || (words[word][0] == 'B' && words[word][1] == 'o');
    if (boom) {
        out[player] = true;
    }
    return play(words, n, k, out, (player + 1) % n, (word + 1) % k, boom ? left - 1 : left);
}

int exam_q4(char* players[], char* words[], int n, int k) {
    (void) players;  // only the index of the winner is needed, not the names
    bool* out = (bool*) malloc(n * sizeof(bool));
    if (!out) return -1;
    clear_flags(out, n);
    int winner = play(words, n, k, out, 0, 0, n);
    free(out);
    return winner;
}
