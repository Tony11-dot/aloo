#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define M 4
#define MAX_ROWS 5

int exam_q4(int board[][M], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int board[MAX_ROWS][M];
    int copy[MAX_ROWS][M];
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < M; j++) {
            if (scanf("%d", &board[i][j]) != 1) return 1;
            copy[i][j] = board[i][j];
        }
    }

    int result = exam_q4(board, n);

    // the board must be the same as it was
    bool same = true;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < M; j++) {
            if (board[i][j] != copy[i][j]) same = false;
        }
    }
    printf("%d %s", result, same ? "ok" : "changed");
    return 0;
}

// Is the number k somewhere on the board already?
bool is_given(int board[][M], int n, int k) {
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < M; j++) {
            if (board[i][j] == k) return true;
        }
    }
    return false;
}

// The number k is at (row, col). Count the ways to place k + 1, k + 2, ..., n * M.
int count_from(int board[][M], int n, int row, int col, int k) {
    if (k == n * M) return 1;
    bool next_is_given = is_given(board, n, k + 1);
    int total = 0;
    int d_row[] = {-1, 1, 0, 0, -1, -1, 1, 1};
    int d_col[] = {0, 0, -1, 1, -1, 1, -1, 1};
    for (int d = 0; d < 8; d++) {
        int r = row + d_row[d], c = col + d_col[d];
        if (r < 0 || r >= n || c < 0 || c >= M) continue;
        if (board[r][c] == k + 1) {
            total += count_from(board, n, r, c, k + 1);      // k + 1 is given right here
        } else if (board[r][c] == 0 && !next_is_given) {
            board[r][c] = k + 1;                              // try it, then take it back
            total += count_from(board, n, r, c, k + 1);
            board[r][c] = 0;
        }
    }
    return total;
}

int exam_q4(int board[][M], int n) {
    // The number 1 is always given: find it and count from there.
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < M; j++) {
            if (board[i][j] == 1) return count_from(board, n, i, j, 1);
        }
    }
    return 0;
}
