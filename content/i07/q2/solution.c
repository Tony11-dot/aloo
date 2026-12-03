#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q2(char a[], int n, char b[], int m);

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

    int n, m;
    char* a = read_arr(&n);
    if (!a) return 1;
    char* b = read_arr(&m);
    if (!b) {
        free(a);
        return 1;
    }
    printf("%d", interview_q2(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

#define MAX_LEN 200

int min3(int x, int y, int z) {
    int smallest = x;
    if (y < smallest) smallest = y;
    if (z < smallest) smallest = z;
    return smallest;
}

int interview_q2(char a[], int n, char b[], int m) {
    // prev[j] = edit distance between the first i-1 letters of a and the first j letters of b
    // cur[j]  = the same for the first i letters of a
    int prev[MAX_LEN + 1];
    int cur[MAX_LEN + 1];
    for (int j = 0; j <= m; j++) prev[j] = j;           // turning "" into b[0..j-1] takes j insertions
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                      // turning a[0..i-1] into "" takes i deletions
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) {
                cur[j] = prev[j - 1];                    // equal letters cost nothing
            } else {
                // replace, delete from a, insert into a
                cur[j] = 1 + min3(prev[j - 1], prev[j], cur[j - 1]);
            }
        }
        for (int j = 0; j <= m; j++) prev[j] = cur[j];
    }
    return prev[m];
}
