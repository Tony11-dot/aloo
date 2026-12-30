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
    int count = 0;
    int* stack = malloc(rows * cols * sizeof(int));
    if (!stack) return -1;
    for (int s = 0; s < rows * cols; s++) {
        if (grid[s] != 1) continue;
        count++;
        int top = 0;
        stack[top++] = s;
        grid[s] = 0;
        while (top > 0) {
            int cur = stack[--top];
            int r = cur / cols, c = cur % cols;
            if (r > 0        && grid[cur - cols] == 1) { grid[cur - cols] = 0; stack[top++] = cur - cols; }
            if (r < rows - 1 && grid[cur + cols] == 1) { grid[cur + cols] = 0; stack[top++] = cur + cols; }
            if (c > 0        && grid[cur - 1]    == 1) { grid[cur - 1]    = 0; stack[top++] = cur - 1; }
            if (c < cols - 1 && grid[cur + 1]    == 1) { grid[cur + 1]    = 0; stack[top++] = cur + 1; }
        }
    }
    free(stack);
    return count;
}
