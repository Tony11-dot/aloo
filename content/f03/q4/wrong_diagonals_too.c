#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 5

void exam_q4(int mat[N][N], int i, int j);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int mat[N][N] = { { 0 } };
    for (int row = 0; row < N; row++) {
        for (int col = 0; col < N; col++) {
            if (scanf("%d", &mat[row][col]) != 1) {
                return 1;
            }
        }
    }
    int i, j;
    if (scanf("%d%d", &i, &j) != 2) {
        return 1;
    }

    exam_q4(mat, i, j);

    for (int row = 0; row < N; row++) {
        for (int col = 0; col < N; col++) {
            printf("%d ", mat[row][col]);
        }
        printf("\n");
    }
    return 0;
}

#define NO_COLOR 0

// Is (i, j) inside the matrix and painted with this color?
bool has_color(int mat[N][N], int i, int j, int color) {
    return i >= 0 && i < N && j >= 0 && j < N && mat[i][j] == color;
}

void exam_q4(int mat[N][N], int i, int j) {
    int color = mat[i][j];
    if (color == NO_COLOR) {
        return; // nothing to paint (and it stops the recursion from bouncing between painted cells)
    }
    mat[i][j] = NO_COLOR;
    // spread to every neighbour that had the same color
    if (has_color(mat, i - 1, j, color)) exam_q4(mat, i - 1, j);
    if (has_color(mat, i + 1, j, color)) exam_q4(mat, i + 1, j);
    if (has_color(mat, i, j - 1, color)) exam_q4(mat, i, j - 1);
    if (has_color(mat, i, j + 1, color)) exam_q4(mat, i, j + 1);
    if (has_color(mat, i + 1, j + 1, color)) exam_q4(mat, i + 1, j + 1);
}
