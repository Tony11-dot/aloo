#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(int arr[], int dest[], int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, k;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &k) != 1) return 1;

    // the number of distinct values of arr that are smaller than k
    int count = 0;
    for (int i = 0; i < n; i++) {
        bool seen = arr[i] >= k;
        for (int j = 0; j < i && !seen; j++) {
            if (arr[j] == arr[i]) seen = true;
        }
        if (!seen) count++;
    }

    // dest has room for n values
    int* dest = (int*) malloc((n + 1) * sizeof(int));
    if (!dest) return 1;
    for (int i = 0; i <= n; i++) dest[i] = 0;

    exam_q3(arr, dest, n, k);

    // print the number of values and then the values of dest
    printf("%d", count);
    for (int i = 0; i < count; i++) {
        printf(" %d", dest[i]);
    }
    // the cell after the last value must stay 0
    if (dest[count] != 0) printf(" extra");
    free(arr);
    free(dest);
    return 0;
}

void exam_q3(int arr[], int dest[], int n, int k) {
    // A histogram over the values 0..k-1: present[v] tells whether v appears in arr.
    bool* present = (bool*) malloc((k + 1) * sizeof(bool));
    if (!present) return;
    for (int v = 0; v <= k; v++) {
        present[v] = false;
    }
    for (int i = 0; i < n; i++) {
        if (arr[i] <= k) {
            present[arr[i]] = true;
        }
    }
    // Reading the histogram from 0 to k - 1 gives the values sorted, without repetitions.
    int used = 0;
    for (int v = 0; v <= k; v++) {
        if (present[v]) {
            dest[used++] = v;
        }
    }
    free(present);
}
