#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int points[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* points = (int*) malloc((n + 1) * sizeof(int));
    if (!points) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &points[i]) != 1) return 1;
    }

    printf("%d", exam_q3(points, n));
    free(points);
    return 0;
}

int exam_q3(int points[], int n) {
    // Write your code here (you can change the next line):
    return 0;
}
