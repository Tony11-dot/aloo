#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int characterReplacement(char s[], int n, int k);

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
    int k;
    if (scanf("%d", &k) != 1) return 1;
    printf("%d", characterReplacement(s, n, k));
    free(s);
    return 0;
}

#define ALPHABET 26

int characterReplacement(char s[], int n, int k) {
    int count[ALPHABET] = {0};   // letters inside the window s[left..right]
    int mostFrequent = 0;        // the highest count seen in any window so far
    int best = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        count[s[right] - 'A']++;
        if (count[s[right] - 'A'] > mostFrequent) mostFrequent = count[s[right] - 'A'];
        while (right - left + 1 - mostFrequent >= k) {   // more than k letters need changing
            count[s[left] - 'A']--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}
