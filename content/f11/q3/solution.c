#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(char letters[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char* letters = (char*) malloc(n + 1);
    if (!letters) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf(" %c", &letters[i]) != 1) return 1;
    }

    printf("%d", exam_q3(letters, n));
    free(letters);
    return 0;
}

#define ABC 26

// Number of pairs of positions (i < j) whose letters have a joint weight of 'total'.
int count_pairs(int hist[ABC], int total) {
    int pairs = 0;
    for (int w1 = 0; w1 < ABC; w1++) {
        int w2 = total - w1;
        if (w2 < w1 || w2 >= ABC) continue;   // count every unordered pair of weights once
        if (w1 == w2) {
            pairs += hist[w1] * (hist[w1] - 1) / 2;   // two different positions with the same letter
        } else {
            pairs += hist[w1] * hist[w2];
        }
    }
    return pairs;
}

int exam_q3(char letters[], int n) {
    int hist[ABC];
    for (int w = 0; w < ABC; w++) {
        hist[w] = 0;
    }
    for (int i = 0; i < n; i++) {
        hist[letters[i] - 'a']++;
    }

    int best_total = 0;
    int best_pairs = -1;
    for (int total = 0; total <= 2 * (ABC - 1); total++) {
        int pairs = count_pairs(hist, total);
        if (pairs > best_pairs) {   // strict: on a tie the smaller joint weight stays
            best_pairs = pairs;
            best_total = total;
        }
    }
    return best_total;
}
