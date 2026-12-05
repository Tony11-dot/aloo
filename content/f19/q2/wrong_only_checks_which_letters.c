#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(char* s, char* t);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int s_len, t_len;
    if (scanf("%d", &s_len) != 1) return 1;
    char* s = (char*) malloc(s_len + 1);
    if (!s || scanf("%s", s) != 1) return 1;
    if (scanf("%d", &t_len) != 1) return 1;
    char* t = (char*) malloc(t_len + 1);
    if (!t || scanf("%s", t) != 1) return 1;

    printf("%d", exam_q2(s, t));
    free(s);
    free(t);
    return 0;
}

#define LETTERS 26

int my_strlen(char* str) {
    int len = 0;
    while (str[len] != '\0') {
        len++;
    }
    return len;
}

// true when the two histograms are equal (Θ(26) = Θ(1))
bool same_histogram(int first[LETTERS], int second[LETTERS]) {
    for (int c = 0; c < LETTERS; c++) {
        if ((first[c] > 0) != (second[c] > 0)) return false;
    }
    return true;
}

int exam_q2(char* s, char* t) {
    int s_len = my_strlen(s), t_len = my_strlen(t);
    // A substring of s is an anagram of t exactly when it has the same histogram of letters.
    int wanted[LETTERS] = {0};
    for (int i = 0; i < t_len; i++) {
        wanted[t[i] - 'a']++;
    }
    // A sliding window of length t_len over s, with its histogram.
    int window[LETTERS] = {0};
    int count = 0;
    for (int i = 0; i < s_len; i++) {
        window[s[i] - 'a']++;                    // the letter that enters the window
        if (i >= t_len) {
            window[s[i - t_len] - 'a']--;        // the letter that leaves it
        }
        if (i >= t_len - 1 && same_histogram(window, wanted)) {
            count++;
        }
    }
    return count;
}
