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

int uniquePathsIII(int grid[], int rows, int cols) {
    // Write your code here (you can change the next line):
    return 0;
}
