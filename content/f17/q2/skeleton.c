#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool exam_q2(int arr[], int n, int min, int max);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, min, max;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d %d", &min, &max) != 2) return 1;

    printf("%s %d %d", exam_q2(arr, n, min, max) ? "true" : "false", min, max);
    free(arr);
    return 0;
}

bool exam_q2(int arr[], int n, int min, int max) {
    // Write your code here (you can change the next line):
    return false;
}
