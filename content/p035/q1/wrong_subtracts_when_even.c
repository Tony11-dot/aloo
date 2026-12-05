#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int diagonalSum(int m[], int n);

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
    printf("%d", diagonalSum(m, n));
    free(m);
    return 0;
}

int diagonalSum(int m[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += m[i * n + i];             // main diagonal
        sum += m[i * n + (n - 1 - i)];   // anti-diagonal
    }
    if (n % 2 == 0) sum -= m[(n / 2) * n + n / 2];   // the centre was added twice
    return sum;
}
