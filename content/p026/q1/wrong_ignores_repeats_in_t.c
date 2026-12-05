#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minWindow(char s[], int n, char t[], int m);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    char* s = read_arr(&n);
    if (!s) return 1;
    int m;
    char* t = read_arr(&m);
    if (!t) return 1;
    printf("%d", minWindow(s, n, t, m));
    free(s);
    free(t);
    return 0;
}

#define ALPHABET 26

int minWindow(char s[], int n, char t[], int m) {
    int need[ALPHABET] = {0};   // need[c] > 0: the window still lacks that many letters c
    for (int i = 0; i < m; i++) need[t[i] - 'a'] = 1;
    int missing = m;            // letters of t not yet covered by the window
    int best = n + 1;           // longer than any window: "nothing found yet"
    int left = 0;
    for (int right = 0; right < n; right++) {
        if (need[s[right] - 'a'] > 0) missing--;   // this letter was really needed
        need[s[right] - 'a']--;
        while (missing == 0) {                     // the window is good: shrink it from the left
            if (right - left + 1 < best) best = right - left + 1;
            need[s[left] - 'a']++;
            if (need[s[left] - 'a'] > 0) missing++;   // we gave up a needed letter
            left++;
        }
    }
    return best > n ? 0 : best;
}
