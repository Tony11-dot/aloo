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

    printf("%d", exam_q2(arr, n, x));
    free(arr);
    return 0;
}

int absolute(int v) {
    return v < 0 ? -v : v;
}

int exam_q2(int arr[], int n, int x) {
    // The absolute values are strictly increasing, so binary search on them.
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (absolute(arr[mid]) < absolute(x)) {
            left = mid + 1;
        } else if (absolute(arr[mid]) > absolute(x)) {
            right = mid - 1;
        } else {
            // The only cell with this absolute value: x is there only if the sign matches too.
            return arr[mid] == x ? mid : -1;
        }
    }
    return -1;
}
