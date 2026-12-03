#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int a[], int n, int m, int b[]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* a = malloc(sizeof(int) * n);
    if (!a) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", a + i) != 1) {
            free(a);
            return 1;
        }
    }
    int m;
    if (scanf("%d", &m) != 1) {
        free(a);
        return 1;
    }
    int* b = malloc(sizeof(int) * n);
    if (!b) {
        free(a);
        return 1;
    }
    int res = exam_q3(a, n, m, b);
    for (int i = 0; i < res; i++) {
        printf("%d ", b[i]);
    }
    free(a);
    free(b);
    return 0;
}

int exam_q3(int a[], int n, int m, int b[]) {
    // Write your code here (you can change the next line):
    return 0;
}
