#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 4

int exam_q4(int map[N][N], int counter[4]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int map[N][N];
    int counter[4] = {0, 0, 0, 0};
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &map[i][j]) != 1) return 1;
            if (map[i][j] > 0) {
                counter[map[i][j] - 1]++;
            }
        }
    }

    printf("%d", exam_q4(map, counter));
    return 0;
}

// The cell (row, col) was just entered. 'len' cells are on the path so far.
// Returns the length of the shortest way to finish from here, or -1 if there is none.
int explore(int map[N][N], int counter[4], int row, int col, int len) {
    // the number that has to be visited now: the smallest one with cells left
    int due = 0;
    while (due < 4 && counter[due] == 0) {
        due++;
    }
    if (due == 4) {
        return len;   // every numbered cell was visited, in order
    }

    int row_step[4] = {1, -1, 0, 0};
    int col_step[4] = {0, 0, 1, -1};
    int best = -1;
    for (int d = 0; d < 4; d++) {
        int r = row + row_step[d];
        int c = col + col_step[d];
        if (r < 0 || r >= N || c < 0 || c >= N) continue;
        int value = map[r][c];
        // forbidden (-1), already visited (-1 too, we mark it) or a number that is not due yet
        if (value == -1 || (value != 0 && value != due + 1)) continue;

        map[r][c] = -1;                     // step onto the cell
        if (value > 0) counter[value - 1]--;
        int result = explore(map, counter, r, c, len + 1);
        if (value > 0) counter[value - 1]++;  // step back
        map[r][c] = value;

        if (result != -1 && (best == -1 || result < best)) {
            best = result;
        }
    }
    return best;
}

int exam_q4(int map[N][N], int counter[4]) {
    map[0][0] = -1;   // the start cell is visited
    int result = explore(map, counter, 0, 0, 1);
    map[0][0] = 0;
    return result;
}
