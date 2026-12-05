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

int exam_q4(int map[N][N], int counter[4]) {
    // Write your code here (you can change the next line):
    return 0;
}
