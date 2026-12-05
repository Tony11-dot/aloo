#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int* arr[], int n, int m);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 1;
    int** arr = (int**) malloc(n * sizeof(int*));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        arr[i] = (int*) malloc(m * sizeof(int));
        if (!arr[i]) return 1;
        for (int j = 0; j < m; j++) {
            if (scanf("%d", &arr[i][j]) != 1) return 1;
        }
    }

    printf("%d", exam_q4(arr, n, m));
    for (int i = 0; i < n; i++) free(arr[i]);
    free(arr);
    return 0;
}

int exam_q4(int* arr[], int n, int m) {
    // Write your code here (you can change the next line):
    return 0;
}
