#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 5

int exam_q4(char mat[N][N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    char mat[N][N];
    for (int i = 0; i < N; ++i) {
        for (int j = 0; j < N; ++j) {
            if (scanf(" %c", &mat[i][j]) != 1) {
                return 1;
            }
        }
    }
    printf("%d", exam_q4(mat));
    return 0;
}

//This is a helper function made for you.
//You are not obligated to use it, and are allowed to change it.
//This function receives the current coordinates of the car,
//and returns the new coordinate after moving one step in the given direction.
void get_next_location(int i, int j, int* next_i, int* next_j, char direction) {
    switch(direction) {
        case 'R':
            *next_i = i;
            *next_j = j + 1;
            break;
        case 'L':
            *next_i = i;
            *next_j = j - 1;
            break;
        case 'U':
            *next_i = i - 1;
            *next_j = j;
            break;
        case 'D':
            *next_i = i + 1;
            *next_j = j;
            break;
    }
}

#define DIRECTIONS 4
#define NOT_FOUND -1
#define USED 'X'

// The car is entering cell (i, j) while driving in direction dir.
// Returns the fewest cranes still to reprogram, or NOT_FOUND if the car cannot reach the target.
int fewest_changes(char mat[N][N], int i, int j, char dir) {
    if (i == N - 1 && j == N - 1) {
        return 0; // arrived
    }
    if (i < 0 || i >= N || j < 0 || j >= N) {
        return NOT_FOUND; // the car left the map and is destroyed
    }
    if (mat[i][j] == 'E') {
        // an empty cell: the car keeps its direction
        int next_i, next_j;
        get_next_location(i, j, &next_i, &next_j, dir);
        return fewest_changes(mat, next_i, next_j, dir);
    }
    if (mat[i][j] == USED) {
        return NOT_FOUND; // a second visit would only make the car go around in circles
    }
    // a crane: try every direction (keeping the crane's own direction costs nothing)
    char original = mat[i][j];
    mat[i][j] = USED;
    char options[DIRECTIONS] = {'R', 'L', 'U', 'D'};
    int best = NOT_FOUND;
    for (int d = 0; d < DIRECTIONS; d++) {
        int next_i, next_j;
        get_next_location(i, j, &next_i, &next_j, options[d]);
        int rest = fewest_changes(mat, next_i, next_j, options[d]);
        if (rest == NOT_FOUND) {
            continue;
        }
        if (options[d] != original) {
            rest++;
        }
        if (best == NOT_FOUND || rest < best) {
            best = rest;
        }
    }
    mat[i][j] = original; // backtrack
    return best;
}

int exam_q4(char mat[N][N]) {
    // the car starts on the crane at mat[0][0]
    return fewest_changes(mat, 0, 0, mat[0][0]);
}
