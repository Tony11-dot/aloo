#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(char** arr, int n, int m);

//Do not change these functions
void free_string_arr(char** arr, int n) {
    for(int i = 0; i < n; ++i) {
        free(arr[i]);
    }
    free(arr);
}

bool read_string(char** s) {
    int len;
    if (scanf("%d", &len) != 1) {
        return false;
    }
    *s = malloc((len + 1) * sizeof(char));
    if (!*s) {
        return false;
    }
    if (scanf("%s", *s) != 1) {
        free(*s);
        return false;
    }
    return true;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = malloc(sizeof(char*) * n);
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (!read_string(arr + i)) {
            free_string_arr(arr, i);
            return 1;
        }
    }
    int m;
    if (scanf("%d", &m) != 1) {
        free_string_arr(arr, n);
        return 1;
    }
    printf("%d", exam_q2(arr, n, m));
    free_string_arr(arr, n);
    return 0;
}

// Can all the strings be written in at most m lines of width at most limit?
// Greedy: keep adding strings to the current line, open a new line only when the next one does not fit.
bool fits(char** arr, int n, int m, int limit) {
    int lines = 1, used = 0;
    for (int i = 0; i < n; i++) {
        int len = strlen(arr[i]);
        if (len > limit) return false;
        if (used + len >= limit) {
            lines++;
            used = len;
        } else {
            used += len;
        }
    }
    return lines <= m;
}

// Binary search for the smallest width that fits: the answer is between 1 and the total length.
int exam_q2(char** arr, int n, int m) {
    int low = 1, high = 0;
    for (int i = 0; i < n; i++) {
        high += strlen(arr[i]);
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (fits(arr, n, m, mid)) {
            high = mid;
        } else {
            low = mid + 1;
        }
    }
    return low;
}
