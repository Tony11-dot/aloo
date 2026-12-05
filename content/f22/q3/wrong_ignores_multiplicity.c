#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define LETTERS 26

int exam_q3(char* s, char* t);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len_s, len_t;
    if (scanf("%d", &len_s) != 1) return 1;
    char* s = (char*) malloc(len_s + 1);
    if (!s || scanf("%s", s) != 1) return 1;
    if (scanf("%d", &len_t) != 1) return 1;
    char* t = (char*) malloc(len_t + 1);
    if (!t || scanf("%s", t) != 1) return 1;

    printf("%d", exam_q3(s, t));
    free(s);
    free(t);
    return 0;
}

int exam_q3(char* s, char* t) {
    // need[c] > 0: copies of c still missing in the window; need[c] < 0: surplus copies of c in the window.
    int need[LETTERS] = {0};
    int missing = 0;
    for (int i = 0; t[i] != '\0'; i++) {
        if (need[t[i] - 'a'] == 0) { need[t[i] - 'a'] = 1; missing++; }
    }

    int best = -1;
    int left = 0;
    for (int right = 0; s[right] != '\0'; right++) {
        int c = s[right] - 'a';
        if (need[c] > 0) missing--;
        need[c]--;
        if (missing > 0) continue;

        // The window [left, right] holds everything: drop the surplus letters on its left edge.
        while (need[s[left] - 'a'] < 0) {
            need[s[left] - 'a']++;
            left++;
        }
        int length = right - left + 1;
        if (best == -1 || length < best) best = length;
    }
    return best;
}
