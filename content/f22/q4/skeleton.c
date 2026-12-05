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

int exam_q4(int roads[N][N], int src, int dest) {
    // Write your code here (you can change the next line):
    return 0;
}
