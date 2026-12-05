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

int exam_q4(int board[][M], int n) {
    // Write your code here (you can change the next line):
    return 0;
}
