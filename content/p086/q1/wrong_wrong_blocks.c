#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void stable_shuffle(int arr[], int n);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr+i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    stable_shuffle(arr, n);
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    free(arr);
    return 0;
}

void swap_blocks(int arr[], int a, int b, int k) {
    for (int i = 0; i < k; i++) {
        int t = arr[a + i];
        arr[a + i] = arr[b + i];
        arr[b + i] = t;
    }
}

void stable_shuffle(int arr[], int n) {
    if (n <= 2) return;
    int half = n / 2, quarter = n / 4;
    stable_shuffle(arr, half);
    stable_shuffle(arr + half, half);
    swap_blocks(arr, 0, half, quarter);
}
