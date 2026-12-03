#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 7

int exam_q4(int mat[N][N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int mat[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &mat[i][j]) != 1) {
                return 1;
            }
        }
    }
    printf("%d", exam_q4(mat));
    return 0;
}

// Place queens row by row. cols[c] marks a used column, diag1[r + c] and diag2[r - c + N - 1] mark used diagonals.
int place(int mat[N][N], int row, int cols[N], int diag1[2 * N], int diag2[2 * N]) {
    if (row == N) {
        return 1; // all the rows have a queen
    }
    int count = 0;
    for (int col = 0; col < N; col++) {
        if (mat[row][col] == 1 || cols[col] || diag1[row + col] || diag2[row - col + N - 1]) {
            continue;
        }
        cols[col] = diag1[row + col] = diag2[row - col + N - 1] = 1;
        count += place(mat, row + 1, cols, diag1, diag2);
        cols[col] = diag1[row + col] = diag2[row - col + N - 1] = 0; // backtrack
    }
    return count;
}

int exam_q4(int mat[N][N]) {
    int cols[N] = {0};
    int diag1[2 * N] = {0};
    int diag2[2 * N] = {0};
    return place(mat, 0, cols, diag1, diag2);
}
