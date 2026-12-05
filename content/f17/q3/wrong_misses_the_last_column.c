#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int* a[], int n, int m);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 1;
    int** a = (int**) malloc(n * sizeof(int*));
    if (!a) return 1;
    for (int i = 0; i < n; i++) {
        a[i] = (int*) malloc(m * sizeof(int));
        if (!a[i]) return 1;
        for (int j = 0; j < m; j++) {
            if (scanf("%d", &a[i][j]) != 1) return 1;
        }
    }

    printf("%d", exam_q3(a, n, m));
    for (int i = 0; i < n; i++) free(a[i]);
    free(a);
    return 0;
}

// Time Θ(n + m), extra space Θ(1).
int exam_q3(int* a[], int n, int m) {
    int count = 0;
    // j = the number of negative numbers in the current row. Going up, a row has at least as many
    // negatives as the row below it (the columns are sorted), so j never has to go back.
    int j = 0;
    for (int i = n - 1; i >= 0; i--) {
        while (j < m - 1 && a[i][j] < 0) {
            j++;
        }
        count += j;
    }
    return count;
}
