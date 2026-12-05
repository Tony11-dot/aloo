#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void gameOfLife(int board[], int rows, int cols);

// Do not change read_matrix!!!
int* read_matrix(int* rows, int* cols) {
    if (scanf("%d %d", rows, cols) != 2) return NULL;
    int* m = malloc((*rows) * (*cols) * sizeof(int));
    if (!m) return NULL;
    for (int i = 0; i < (*rows) * (*cols); i++) {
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

    int rows, cols;
    int* board = read_matrix(&rows, &cols);
    if (!board) return 1;
    gameOfLife(board, rows, cols);
    for (int i = 0; i < rows * cols; i++) {
        if (i > 0) printf(" ");
        printf("%d", board[i]);
    }
    free(board);
    return 0;
}

void gameOfLife(int board[], int rows, int cols) {
    // bit 0 of a cell is its old state, bit 1 will hold its new state
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int alive = 0;
            for (int dr = -1; dr <= 1; dr++) {
                for (int dc = -1; dc <= 1; dc++) {
                    int nr = r + dr, nc = c + dc;
                    if ((dr != 0 || dc != 0) && nr >= 0 && nr < rows && nc >= 0 && nc < cols)
                        alive += board[nr * cols + nc] & 1;   // read only the old state
                }
            }
            int old = board[r * cols + c] & 1;
            if ((old == 1 && (alive == 2 || alive == 3)) || (old == 0 && (alive == 2 || alive == 3)))
                board[r * cols + c] |= 2;
        }
    }
    for (int i = 0; i < rows * cols; i++) board[i] >>= 1;   // the new state becomes the cell
}
