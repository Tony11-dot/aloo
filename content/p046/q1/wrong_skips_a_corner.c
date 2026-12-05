#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void spiralOrder(int m[], int rows, int cols, int out[]);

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
    int* m = read_matrix(&rows, &cols);
    if (!m) return 1;
    int* out = malloc(rows * cols * sizeof(int));
    if (!out) return 1;
    spiralOrder(m, rows, cols, out);
    for (int i = 0; i < rows * cols; i++) {
        if (i > 0) printf(" ");
        printf("%d", out[i]);
    }
    free(m);
    free(out);
    return 0;
}

void spiralOrder(int m[], int rows, int cols, int out[]) {
    int top = 0, bottom = rows - 1, left = 0, right = cols - 1;   // the part of the grid still unread
    int k = 0;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out[k++] = m[top * cols + c];        // along the top row
        top++;
        for (int r = top + 1; r <= bottom; r++) out[k++] = m[r * cols + right];      // down the right column
        right--;
        if (top <= bottom) {                                                     // is there a bottom row left?
            for (int c = right; c >= left; c--) out[k++] = m[bottom * cols + c];
            bottom--;
        }
        if (left <= right) {                                                     // is there a left column left?
            for (int r = bottom; r >= top; r--) out[k++] = m[r * cols + left];
            left++;
        }
    }
}
