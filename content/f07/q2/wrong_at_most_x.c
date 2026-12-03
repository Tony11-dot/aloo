#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 6

int exam_q2(int mat[N][N], int x);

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
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d", exam_q2(mat, x));
    return 0;
}

int exam_q2(int mat[N][N], int x) {
    // Walk a staircase from the bottom-left corner.
    // If mat[row][col] < x, then so is everything above it in the column (the column is sorted): add row + 1 and move right.
    // Otherwise everything below it in the row's columns to the right is also >= x, so move up.
    int count = 0;
    int row = N - 1, col = 0;
    while (row >= 0 && col < N) {
        if (mat[row][col] <= x) {
            count += row + 1;
            col++;
        } else {
            row--;
        }
    }
    return count;
}
