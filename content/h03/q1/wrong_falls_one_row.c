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

void apply_gravity(int board[][MAX_SIZE], int rows, int cols) {
    for (int row = rows - 2; row >= 0; row--) {
        for (int col = 0; col < cols; col++) {
            if (board[row][col] > 0 && board[row + 1][col] == EMPTY) {
                board[row + 1][col] = board[row][col];
                board[row][col] = EMPTY;
            }
        }
    }
}
