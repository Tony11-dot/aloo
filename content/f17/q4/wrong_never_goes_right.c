#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int* arr[], int n, int m);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 1;
    int** arr = (int**) malloc(n * sizeof(int*));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        arr[i] = (int*) malloc(m * sizeof(int));
        if (!arr[i]) return 1;
        for (int j = 0; j < m; j++) {
            if (scanf("%d", &arr[i][j]) != 1) return 1;
        }
    }

    printf("%d", exam_q4(arr, n, m));
    for (int i = 0; i < n; i++) free(arr[i]);
    free(arr);
    return 0;
}

int max(int a, int b) {
    return a > b ? a : b;
}

// The length of the longest increasing path that starts at (row, col).
int longest_from(int* arr[], int n, int m, int row, int col) {
    int best_down = 0, best_right = 0;
    // go down only into a strictly larger number (otherwise the call would be useless)
    if (row + 1 < n && arr[row + 1][col] > arr[row][col]) {
        best_down = longest_from(arr, n, m, row + 1, col);
    }
    if (false && col + 1 < m && arr[row][col + 1] > arr[row][col]) {
        best_right = longest_from(arr, n, m, row, col + 1);
    }
    // this cell, and then the better continuation
    return 1 + max(best_down, best_right);
}

int exam_q4(int* arr[], int n, int m) {
    return longest_from(arr, n, m, 0, 0);
}
