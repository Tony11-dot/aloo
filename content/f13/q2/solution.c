#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc((n + 1) * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int index = exam_q2(arr, n);

    // Several indices can be correct, so the program checks yours. It prints "OK" and the
    // number of correct indices when yours is one of them, and "WRONG" otherwise.
    int correct = 0;
    for (int i = 1; i < n; i++) {
        if (arr[i - 1] <= 0 && arr[i] > 0) correct++;
    }
    if (index >= 1 && index < n && arr[index - 1] <= 0 && arr[index] > 0) {
        printf("OK %d", correct);
    } else {
        printf("WRONG");
    }
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n) {
    // Invariant: arr[low] <= 0 and arr[high] > 0. Some "turn to positive" lies between them.
    int low = 0;
    int high = n - 1;
    while (high - low > 1) {
        int mid = low + (high - low) / 2;
        if (arr[mid] <= 0) {
            low = mid;
        } else {
            high = mid;
        }
    }
    return high;   // arr[high - 1] <= 0 and arr[high] > 0
}
