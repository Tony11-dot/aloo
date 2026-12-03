#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int a[], int n, int m, int b[]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* a = malloc(sizeof(int) * n);
    if (!a) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", a + i) != 1) {
            free(a);
            return 1;
        }
    }
    int m;
    if (scanf("%d", &m) != 1) {
        free(a);
        return 1;
    }
    int* b = malloc(sizeof(int) * n);
    if (!b) {
        free(a);
        return 1;
    }
    int res = exam_q3(a, n, m, b);
    for (int i = 0; i < res; i++) {
        printf("%d ", b[i]);
    }
    free(a);
    free(b);
    return 0;
}

int exam_q3(int a[], int n, int m, int b[]) {
    // counts[v] = how many times v appears in a
    int* counts = malloc((m + 1) * sizeof(int));
    // owner[c] = the number that appears exactly c times (0 if there is none); a count is at most n
    int* owner = malloc((n + 1) * sizeof(int));
    if (!counts || !owner) {
        free(counts);
        free(owner);
        return 0;
    }
    for (int v = 0; v <= m; v++) {
        counts[v] = 0;
    }
    for (int c = 0; c <= n; c++) {
        owner[c] = 0;
    }
    for (int i = 0; i < n; i++) {
        counts[a[i]]++;
    }
    // No two numbers share a count, so every count has at most one owner.
    for (int v = 1; v <= m; v++) {
        if (counts[v] > 0) {
            owner[counts[v]] = v;
        }
    }
    // Walking the counts upwards writes the numbers from the least frequent to the most frequent.
    int size = 0;
    for (int c = 1; c <= n; c++) {
        if (owner[c] != 0) {
            b[size++] = owner[c];
        }
    }
    free(counts);
    free(owner);
    return size;
}
