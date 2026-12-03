#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define ARR_MIN -100
#define ARR_MAX 100

void read_array_recursive(int* arr, int index, int n);
int exam_q4(int* arr, int n, int x);

void read_array_recursive(int* arr, int index, int n) {
    if (index == n) {
        return;
    }
    if (scanf("%d", &arr[index]) != 1) {
        exit(1);
    }
    read_array_recursive(arr, index + 1, n);
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;

    int* arr = (int*)malloc(n * sizeof(int));
    if (arr == NULL) {
        return 1;
    }

    read_array_recursive(arr, 0, n);

    int x;
    if (scanf("%d", &x) != 1) return 1;

    int result = exam_q4(arr, n, x);

    printf("%d", result);

    free(arr);

    return 0;
}

int exam_q4(int* arr, int n, int x) {
    // Write your code here (you can change the next line):
    return 0;
}
