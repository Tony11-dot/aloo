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

int exam_q4(char mat[N][N]) {
    // Write your code here (you can change the next line):
    return 0;
}
