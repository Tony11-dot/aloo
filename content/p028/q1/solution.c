#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int uniquePathsIII(int grid[], int rows, int cols);

// Do not change read_grid!!!
int* read_grid(int* rows, int* cols) {
    if (scanf("%d %d", rows, cols) != 2) return NULL;
    int* grid = malloc((*rows) * (*cols) * sizeof(int));
    if (!grid) return NULL;
    for (int i = 0; i < (*rows) * (*cols); i++) {
        if (scanf("%d", grid+i) != 1) {
            free(grid);
            return NULL;
        }
    }
    return grid;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int rows, cols;
    int* grid = read_grid(&rows, &cols);
    if (!grid) return 1;
    printf("%d", uniquePathsIII(grid, rows, cols));
    free(grid);
    return 0;
}

// Routes from (r, c) to the end that visit all `left` free squares still unvisited.
int walk(int grid[], int rows, int cols, int r, int c, int left) {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return 0;
    int cell = grid[r * cols + c];
    if (cell == -1) return 0;                    // obstacle, or a square already used
    if (cell == 2) return left == 0 ? 1 : 0;     // the end counts only if nothing free is left
    if (cell == 0) left--;
    grid[r * cols + c] = -1;                     // mark as used
    int routes = walk(grid, rows, cols, r + 1, c, left) + walk(grid, rows, cols, r - 1, c, left)
               + walk(grid, rows, cols, r, c + 1, left) + walk(grid, rows, cols, r, c - 1, left);
    grid[r * cols + c] = cell;                   // unmark: other routes may use it
    return routes;
}

int uniquePathsIII(int grid[], int rows, int cols) {
    int free = 0, startR = 0, startC = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r * cols + c] == 0) free++;
            if (grid[r * cols + c] == 1) { startR = r; startC = c; }
        }
    }
    return walk(grid, rows, cols, startR, startC, free);
}
