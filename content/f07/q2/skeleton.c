#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 6

int exam_q2(int mat[N][N], int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int mat[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &mat[i][j]) != 1) {
                return 1;
            }
        }
    }
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d", exam_q2(mat, x));
    return 0;
}

int exam_q2(int mat[N][N], int x) {
    // Write your code here (you can change the next line):
    return 0;
}
