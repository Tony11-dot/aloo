#include <stdio.h>

#define MAX_SIZE 100

void apply_gravity(int board[][MAX_SIZE], int rows, int cols);

// DO NOT CHANGE MAIN
int main(void)
{
    int rows, cols;
    int board[MAX_SIZE][MAX_SIZE];

    if (scanf("%d %d", &rows, &cols) != 2) {
        return 0;
    }

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (scanf("%d", &board[i][j]) != 1) {
                return 0;
            }
        }
    }

    apply_gravity(board, rows, cols);

    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            if (j > 0) {
                printf(" ");
            }
            printf("%d", board[i][j]);
        }
        printf("\n");
    }

    return 0;
}

#define EMPTY 0
#define SHELF -1

// Drops the boxes of column col that lie between row bottom and the first shelf above it onto row bottom, keeping their
// order; returns the shelf's row (-1 when the stretch reaches the top).
int settle_stretch(int board[][MAX_SIZE], int col, int bottom) {
    int land = bottom, row = bottom;
    for (; row >= 0 && board[row][col] != SHELF; row--) {
        if (board[row][col] != EMPTY) {
            int box = board[row][col];
            board[row][col] = EMPTY;
            board[land][col] = box;
            land--;
        }
    }
    return row;
}

// Settles one column, stretch by stretch from the bottom up: shelves split it.
void settle_column(int board[][MAX_SIZE], int rows, int col) {
    int row = rows - 1;
    while (row >= 0) {
        row = settle_stretch(board, col, row) - 1;
    }
}

void apply_gravity(int board[][MAX_SIZE], int rows, int cols) {
    for (int col = 0; col < cols; col++) {
        settle_column(board, rows, col);
    }
}
