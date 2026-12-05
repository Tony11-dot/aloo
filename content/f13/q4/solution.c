#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 8
#define M 100

int exam_q4(int mat[N][N], int sizes[N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int mat[N][N];
    int sizes[N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &mat[i][j]) != 1) return 1;
        }
    }
    for (int i = 0; i < N; i++) {
        if (scanf("%d", &sizes[i]) != 1) return 1;
    }

    printf("%d", exam_q4(mat, sizes));
    return 0;
}

// Can file 'file' be put on computer 'pc', given where the files before it were put?
bool fits(int mat[N][N], int sizes[N], int computer_of[N], int file, int pc) {
    int load = sizes[file];
    for (int other = 0; other < file; other++) {
        if (computer_of[other] == pc) {
            if (mat[other][file] == 1) return false;   // they must be on different computers
            load += sizes[other];
        }
    }
    return load <= M;
}

// Place the files 'file'..N-1; 'used' computers are in use. Returns the smallest total number
// of computers, or -1 if no placement is possible.
int place(int mat[N][N], int sizes[N], int computer_of[N], int file, int used) {
    if (file == N) {
        return used;
    }
    int best = -1;
    for (int pc = 0; pc <= used; pc++) {   // an existing computer, or one new computer (pc == used)
        if (!fits(mat, sizes, computer_of, file, pc)) continue;
        computer_of[file] = pc;
        int result = place(mat, sizes, computer_of, file + 1, pc == used ? used + 1 : used);
        if (result != -1 && (best == -1 || result < best)) {
            best = result;
        }
    }
    return best;
}

int exam_q4(int mat[N][N], int sizes[N]) {
    int computer_of[N];
    for (int i = 0; i < N; i++) {
        computer_of[i] = -1;
    }
    return place(mat, sizes, computer_of, 0, 0);
}
