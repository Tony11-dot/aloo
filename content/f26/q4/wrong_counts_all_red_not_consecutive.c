#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 6

int exam_q4(int dist[N][N], bool red_ones[N], int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int dist[N][N];
    bool red_ones[N];
    int k;
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &dist[i][j]) != 1) return 1;
        }
    }
    for (int i = 0; i < N; i++) {
        int red;
        if (scanf("%d", &red) != 1) return 1;
        red_ones[i] = red != 0;
    }
    if (scanf("%d", &k) != 1) return 1;

    printf("%d", exam_q4(dist, red_ones, k));
    return 0;
}

// The tour so far ends at `city`; `red_run` red settlements in a row end there, `visited_count` settlements
// are visited. Returns the shortest length of the rest of a legal tour, or -1 if there is none.
int extend_tour(int dist[N][N], bool red_ones[N], int k, int city, bool visited[N], int visited_count, int red_run) {
    if (visited_count == N) return 0;
    int best = -1;
    for (int next = 0; next < N; next++) {
        if (visited[next] || dist[city][next] < 0) continue;       // visited already, or no road
        int next_run = red_ones[next] ? red_run + 1 : red_run;
        if (next_run > k) continue;                                // too many red settlements in a row
        visited[next] = true;
        int rest = extend_tour(dist, red_ones, k, next, visited, visited_count + 1, next_run);
        visited[next] = false;
        if (rest >= 0 && (best == -1 || dist[city][next] + rest < best)) {
            best = dist[city][next] + rest;
        }
    }
    return best;
}

int exam_q4(int dist[N][N], bool red_ones[N], int k) {
    int best = -1;
    for (int start = 0; start < N; start++) {            // the tour may start anywhere
        int run = red_ones[start] ? 1 : 0;
        if (run > k) continue;
        bool visited[N] = {false};
        visited[start] = true;
        int length = extend_tour(dist, red_ones, k, start, visited, 1, run);
        if (length >= 0 && (best == -1 || length < best)) best = length;
    }
    return best;
}
