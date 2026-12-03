#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(char s[], int n, char t[], int m);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr + i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n, m;
    char* s = read_arr(&n);
    if (!s) return 1;
    char* t = read_arr(&m);
    if (!t) {
        free(s);
        return 1;
    }
    printf("%d", exam_q3(s, n, t, m));
    free(s);
    free(t);
    return 0;
}

#define LETTERS 26

int exam_q3(char s[], int n, char t[], int m) {
    // need[c] = how many more copies of letter c the current window still needs (negative: it has extra copies)
    int need[LETTERS] = {0};
    for (int i = 0; i < m; i++) {
        need[t[i] - 'a'] = 1;
    }
    int missing = m; // letters of t (with multiplicity) not yet covered by the window
    int best = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        if (need[s[right] - 'a'] > 0) {
            missing--;
        }
        need[s[right] - 'a']--;
        // while the window s[left..right] covers t, try to shrink it from the left
        while (missing == 0) {
            int length = right - left + 1;
            if (best == 0 || length < best) {
                best = length;
            }
            need[s[left] - 'a']++;
            if (need[s[left] - 'a'] > 0) {
                missing++;
            }
            left++;
        }
    }
    return best;
}
