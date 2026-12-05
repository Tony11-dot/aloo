#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void rotateImage(int m[], int n);

// Do not change read_matrix!!!
int* read_matrix(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* m = malloc((*n) * (*n) * sizeof(int));
    if (!m) return NULL;
    for (int i = 0; i < (*n) * (*n); i++) {
        if (scanf("%d", m+i) != 1) {
            free(m);
            return NULL;
        }
    }
    return m;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    int* m = read_matrix(&n);
    if (!m) return 1;
    rotateImage(m, n);
    for (int i = 0; i < n * n; i++) {
        if (i > 0) printf(" ");
        printf("%d", m[i]);
    }
    free(m);
    return 0;
}

void rotateImage(int m[], int n) {
    for (int r = 0; r < (n - 1) / 2; r++) {
        for (int c = r; c < n - 1 - r; c++) {   // one cell of the top side of ring r, and its 3 partners
            int saved = m[r * n + c];                                   // top
            m[r * n + c] = m[(n - 1 - c) * n + r];                      // left -> top
            m[(n - 1 - c) * n + r] = m[(n - 1 - r) * n + (n - 1 - c)];  // bottom -> left
            m[(n - 1 - r) * n + (n - 1 - c)] = m[c * n + (n - 1 - r)];  // right -> bottom
            m[c * n + (n - 1 - r)] = saved;                             // top -> right
        }
    }
}
