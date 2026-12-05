#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define M 5
#define N 5
#define MAX_WORD 12

int exam_q4(char letters[M][N], char* word);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    char letters[M][N];
    char copy[M][N];
    for (int i = 0; i < M; i++) {
        char row[N + 1];
        if (scanf("%s", row) != 1) return 1;
        for (int j = 0; j < N; j++) {
            letters[i][j] = row[j];
            copy[i][j] = row[j];
        }
    }
    char word[MAX_WORD + 1] = "";
    if (scanf("%12s", word) != 1) word[0] = '\0';   // an empty word: the line is empty

    int result = exam_q4(letters, word);

    // the grid must be the same as it was
    bool same = true;
    for (int i = 0; i < M; i++) {
        for (int j = 0; j < N; j++) {
            if (letters[i][j] != copy[i][j]) same = false;
        }
    }
    printf("%d %s", result, same ? "ok" : "changed");
    return 0;
}

#define VISITED '#'

// The number of paths that start at (row, col) and spell `word` (the rest of the word to match).
int paths_from(char letters[M][N], int row, int col, char* word) {
    if (letters[row][col] != word[0]) return 0;   // also covers a cell that is already on the path
    if (word[1] == '\0') return 1;                // the last letter matched: one path
    char saved = letters[row][col];
    letters[row][col] = VISITED;                  // this cell is on the path now
    int total = 0;
    for (int d_row = -1; d_row <= 1; d_row++) {
        for (int d_col = -1; d_col <= 1; d_col++) {
            int next_row = row + d_row, next_col = col + d_col;
            bool moves = (d_row != 0) != (d_col != 0);
            bool inside = next_row >= 0 && next_row < M && next_col >= 0 && next_col < N;
            if (moves && inside) {
                total += paths_from(letters, next_row, next_col, word + 1);
            }
        }
    }
    letters[row][col] = saved;                    // backtrack: the grid is as it was
    return total;
}

int exam_q4(char letters[M][N], char* word) {
    if (word[0] == '\0') return 1;                // the only path of an empty word is the empty path
    int total = 0;
    for (int row = 0; row < M; row++) {
        for (int col = 0; col < N; col++) {
            total += paths_from(letters, row, col, word);
        }
    }
    return total;
}
