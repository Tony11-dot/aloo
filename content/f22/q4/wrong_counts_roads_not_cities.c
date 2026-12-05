#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 8

int exam_q4(int roads[N][N], int src, int dest);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int src, dest;
    if (scanf("%d %d", &src, &dest) != 2) return 1;
    int roads[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &roads[i][j]) != 1) return 1;
        }
    }

    printf("%d", exam_q4(roads, src, dest));
    return 0;
}

// The longest simple path from `from` to `dest` that avoids the visited cities, counted in cities
// (`from` and `dest` included), or -1 if there is none.
int longest_from(int roads[N][N], int from, int dest, bool visited[N]) {
    if (from == dest) return 0;
    visited[from] = true;
    int best = -1;
    for (int next = 0; next < N; next++) {
        if (roads[from][next] && !visited[next]) {
            int rest = longest_from(roads, next, dest, visited);
            if (rest != -1 && rest + 1 > best) best = rest + 1;
        }
    }
    visited[from] = false;      // back out: other paths may use this city
    return best;
}

int exam_q4(int roads[N][N], int src, int dest) {
    bool visited[N] = {false};
    return longest_from(roads, src, dest, visited);
}
