#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 5

int exam_q4(int mat[N][N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int mat[N][N];
    for (int i = 0; i < N; ++i) {
        for (int j = 0; j < N; ++j) {
            if (scanf("%d", &mat[i][j]) != 1) {
                return 1;
            }
        }
    }
    printf("%d", exam_q4(mat));
    return 0;
}

#define WALL 0
#define NOT_FOUND -1

// The cheapest way to finish from (i, j), counting the cost of (i, j) itself. NOT_FOUND if there is none.
int cheapest_from(int mat[N][N], int i, int j) {
    if (i < 0 || i >= N || j < 0 || j >= N || mat[i][j] == WALL) {
        return NOT_FOUND;
    }
    int cost = mat[i][j];
    if (i == N - 1 && j == N - 1) {
        return cost;
    }
    mat[i][j] = WALL; // mark the room as used on the current route
    int moves[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    int best = NOT_FOUND;
    for (int d = 0; d < 4; d++) {
        int rest = cheapest_from(mat, i + moves[d][0], j + moves[d][1]);
        if (rest != NOT_FOUND && (best == NOT_FOUND || rest < best)) {
            best = rest;
        }
    }
    mat[i][j] = cost; // backtrack
    return best == NOT_FOUND ? NOT_FOUND : cost + best;
}

int exam_q4(int mat[N][N]) {
    return cheapest_from(mat, 0, 0);
}
