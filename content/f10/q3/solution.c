#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 4

int exam_q3(int mat[N][N], int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int mat[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &mat[i][j]) != 1) return 1;
        }
    }
    int x;
    if (scanf("%d", &x) != 1) return 1;

    printf("%d", exam_q3(mat, x));
    return 0;
}

// Sum of the square with top-left corner (row, col) and side 'size', from the prefix sums.
// prefix[i][j] is the sum of the rectangle of rows < i and columns < j.
int square_sum(int prefix[N + 1][N + 1], int row, int col, int size) {
    return prefix[row + size][col + size] - prefix[row][col + size]
         - prefix[row + size][col] + prefix[row][col];
}

int exam_q3(int mat[N][N], int x) {
    // The extra N x N (plus a border) matrix: prefix sums of mat.
    int prefix[N + 1][N + 1];
    for (int i = 0; i <= N; i++) {
        for (int j = 0; j <= N; j++) {
            if (i == 0 || j == 0) {
                prefix[i][j] = 0;
            } else {
                prefix[i][j] = mat[i - 1][j - 1] + prefix[i - 1][j] + prefix[i][j - 1] - prefix[i - 1][j - 1];
            }
        }
    }

    int count = 0;
    for (int size = 1; size <= N; size++) {
        for (int row = 0; row + size <= N; row++) {
            for (int col = 0; col + size <= N; col++) {
                if (square_sum(prefix, row, col, size) == x) {
                    count++;
                }
            }
        }
    }
    return count;
}
