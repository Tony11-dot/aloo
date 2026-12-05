#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n, int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, x;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &x) != 1) return 1;

    int index = exam_q2(arr, n, x);

    // Several indices can be correct, so the program checks your answer. It prints "found K" (K is the number
    // of cells that hold x) when the index you returned holds x, "none" when you returned -1 and x is not in
    // the array, and "wrong" otherwise.
    int copies = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) copies++;
    }
    if (index == -1 && copies == 0) {
        printf("none");
    } else if (index >= 0 && index < n && arr[index] == x) {
        printf("found %d", copies);
    } else {
        printf("wrong");
    }
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int x) {
    // Write your code here (you can change the next line):
    return -2;
}
