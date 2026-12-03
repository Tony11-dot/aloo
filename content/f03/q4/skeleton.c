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

void exam_q4(int mat[N][N], int i, int j) {
    // Write your code here (you can change the next line):
}
