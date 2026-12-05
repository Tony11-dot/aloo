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
    int* arr = (int*) malloc((n + 1) * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &x) != 1) return 1;

    int index = exam_q2(arr, n, x);

    // If x appears several times, any of its indices is a correct answer, so the program
    // checks yours. It prints "FOUND" and how many times x appears, "ABSENT", or "WRONG".
    int times = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) times++;
    }
    if (index == -1 && times == 0) {
        printf("ABSENT");
    } else if (index >= 0 && index < n && arr[index] == x) {
        printf("FOUND %d", times);
    } else {
        printf("WRONG");
    }
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int x) {
    // Write your code here (you can change the next line):
    return -1;
}
