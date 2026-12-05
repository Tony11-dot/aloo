#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int* arr1, int n1, int* arr2, int n2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n1, n2;
    if (scanf("%d", &n1) != 1) return 1;
    int* arr1 = (int*) malloc((n1 + 1) * sizeof(int));
    if (!arr1) return 1;
    for (int i = 0; i < n1; i++) {
        if (scanf("%d", &arr1[i]) != 1) return 1;
    }
    if (scanf("%d", &n2) != 1) return 1;
    int* arr2 = (int*) malloc((n2 + 1) * sizeof(int));
    if (!arr2) return 1;
    for (int i = 0; i < n2; i++) {
        if (scanf("%d", &arr2[i]) != 1) return 1;
    }

    int result = exam_q4(arr1, n1, arr2, n2);
    printf("%d %d %d", result, n1, n2);
    free(arr1);
    free(arr2);
    return 0;
}

int exam_q4(int* arr1, int n1, int* arr2, int n2) {
    // Write your code here (you can change the next line):
    return 0;
}
