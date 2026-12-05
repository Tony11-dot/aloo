#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_GROUPS 4

int exam_q4(int arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int total = 0;
    for (int i = 0; i < n; i++) total += arr[i];

    printf("%d %d", exam_q4(arr, n), total);
    free(arr);
    return 0;
}

int exam_q4(int arr[], int n) {
    // Write your code here (you can change the next line):
    return -1;
}
