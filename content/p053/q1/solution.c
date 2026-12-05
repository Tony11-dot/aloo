#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int lcsLength(char a[], int n, char b[], int m);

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
    char* a = read_arr(&n);
    if (!a) return 1;
    int m;
    char* b = read_arr(&m);
    if (!b) return 1;
    printf("%d", lcsLength(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

#define MAX_LEN 300

int lcsLength(char a[], int n, char b[], int m) {
    // before[j]: the answer for the first i-1 letters of a and the first j letters of b
    // now[j]:    the answer for the first i letters of a and the first j letters of b
    int before[MAX_LEN + 1] = {0};
    int now[MAX_LEN + 1] = {0};
    for (int i = 1; i <= n; i++) {
        now[0] = 0;
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) {
                now[j] = before[j - 1] + 1;                          // the equal letters extend the best so far
            } else {
                now[j] = before[j] > now[j - 1] ? before[j] : now[j - 1];   // drop a letter of a, or of b
            }
        }
        for (int j = 0; j <= m; j++) before[j] = now[j];
    }
    return before[m];
}
