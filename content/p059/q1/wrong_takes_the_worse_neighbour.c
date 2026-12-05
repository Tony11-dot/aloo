#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minInitialHealth(int d[], int rows, int cols);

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
    int* d = read_matrix(&rows, &cols);
    if (!d) return 1;
    printf("%d", minInitialHealth(d, rows, cols));
    free(d);
    return 0;
}

#define MAX_COLS 20
#define INF 1000000000

int minInitialHealth(int d[], int rows, int cols) {
    // need[c]: the least health needed when entering the room (r, c) and going on to the bottom-right room;
    // while row r is being filled, need[c] still holds the value of the room below
    int need[MAX_COLS];
    for (int r = rows - 1; r >= 0; r--) {
        for (int c = cols - 1; c >= 0; c--) {
            int after;   // the health needed right after leaving this room
            if (r == rows - 1 && c == cols - 1) {
                after = 1;
            } else {
                int down = (r < rows - 1) ? need[c] : INF;
                int right = (c < cols - 1) ? need[c + 1] : INF;
                after = (down < right || down == INF) ? right : down;
            }
            int here = after - d[r * cols + c];   // the room changes the health by d, so we must come in with this
            need[c] = here < 1 ? 1 : here;         // and never below 1
        }
    }
    return need[0];
}
