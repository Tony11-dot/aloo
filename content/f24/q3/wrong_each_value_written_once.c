#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(int arr[], int n);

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

    exam_q3(arr, n);

    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%d" : " %d", arr[i]);
    }
    free(arr);
    return 0;
}

void exam_q3(int arr[], int n) {
    // Counting sort: the values are in [-n, n], so there are 2n + 1 possible values.
    // The value v is counted in cell v + n.
    int size = 2 * n + 1;
    int* count = (int*) malloc(size * sizeof(int));
    if (!count) return;
    for (int i = 0; i < size; i++) {
        count[i] = 0;
    }
    for (int i = 0; i < n; i++) {
        count[arr[i] + n]++;
    }

    // Write the values back in ascending order.
    int next = 0;
    for (int cell = 0; cell < size; cell++) {
        for (int times = 0; times < (count[cell] > 0 ? 1 : 0); times++) {
            arr[next++] = cell - n;
        }
    }
    free(count);
}
