#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 5
#define TEAMS 2

int exam_q4(int A[N][N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int A[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &A[i][j]) != 1) return 1;
        }
    }

    printf("%d", exam_q4(A));
    return 0;
}

// Can player p join team t, given the teams of the players 0 .. p - 1?
bool can_join(int A[N][N], int team_of[N], int p, int t) {
    for (int q = p - 1; q < p; q++) {
        if (q >= 0 && team_of[q] == t && A[p][q] == 0) return false;
    }
    return true;
}

// Players 0 .. p - 1 are placed; count the ways to place the rest.
int count_from(int A[N][N], int team_of[N], int p) {
    if (p == N) return 1;
    int total = 0;
    for (int t = 0; t < TEAMS; t++) {
        if (can_join(A, team_of, p, t)) {
            team_of[p] = t;
            total += count_from(A, team_of, p + 1);
        }
    }
    return total;
}

int exam_q4(int A[N][N]) {
    int team_of[N];
    // Swapping the two team names gives the same split, so player 0 always goes to team 0.
    team_of[0] = 0;
    return count_from(A, team_of, 1);
}
