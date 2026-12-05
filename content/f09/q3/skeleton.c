#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int arr[][2], int n, int* output);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int (*arr)[2] = (int (*)[2]) malloc(n * sizeof(int[2]));
    if (!arr) return 1;
    int total = 0;
    for (int i = 0; i < n; i++) {
        if (scanf("%d %d", &arr[i][0], &arr[i][1]) != 2) return 1;
        total += arr[i][1] - arr[i][0] + 1;
    }
    // 'output' has enough room for every number of every interval
    int* output = (int*) malloc(total * sizeof(int));
    if (!output) return 1;

    int len = exam_q3(arr, n, output);

    printf("%d", len);
    for (int i = 0; i < len; i++) {
        printf(" %d", output[i]);
    }
    free(output);
    free(arr);
    return 0;
}

int exam_q3(int arr[][2], int n, int* output) {
    // Write your code here (you can change the next line):
    return 0;
}
