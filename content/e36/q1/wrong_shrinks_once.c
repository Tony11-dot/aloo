#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"

void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mt_q1(char arr[], int n);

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

// Uncomment the first line in main if you don't know the answer.
// Otherwise, do not change main!!!
int main() {
    // printIDontKnow();
    int n;
    char* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", mt_q1(arr, n));
    free(arr);
    return 0;
}

int mt_q1(char arr[], int n) {
    bool inArr[26] = {false};
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (!inArr[arr[i] - 'a']) {
            inArr[arr[i] - 'a'] = true;
            total++;
        }
    }
    int counts[26] = {0};
    int inWindow = 0;
    int best = n;
    int left = 0;
    for (int right = 0; right < n; right++) {
        if (counts[arr[right] - 'a']++ == 0) {
            inWindow++;
        }
        if (inWindow == total) {  // "if" instead of "while": shrinks by one step only
            if (right - left + 1 < best) {
                best = right - left + 1;
            }
            if (--counts[arr[left] - 'a'] == 0) {
                inWindow--;
            }
            left++;
        }
    }
    return best;
}
