#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>

#define MAX_SIZE 50

void apply_gravity(int board[][MAX_SIZE], int rows, int cols);

int main() {
    int rows = 0, cols = 0;
    int board[MAX_SIZE][MAX_SIZE] = {{0}};
    if (scanf("%d %d", &rows, &cols) != 2) {
        return 0;
    }
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            scanf("%d", &board[i][j]);
        }
    }
    apply_gravity(board, rows, cols);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            printf(j == 0 ? "%d" : " %d", board[i][j]);
        }
        printf("\n");
    }
    return 0;
}

void apply_gravity(int board[][MAX_SIZE], int rows, int cols) {
// Write your code here.
}
