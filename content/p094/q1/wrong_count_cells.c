#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int numIslands(int grid[], int rows, int cols);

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
    int* grid = read_matrix(&rows, &cols);
    if (!grid) return 1;
    printf("%d", numIslands(grid, rows, cols));
    free(grid);
    return 0;
}

int numIslands(int grid[], int rows, int cols) {
    int count = 0;                                     // BUG: counts land cells, not islands
    for (int i = 0; i < rows * cols; i++) if (grid[i] == 1) count++;
    return count;
}
