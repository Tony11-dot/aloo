#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q3(int* arr, int n, int a, int b, int c);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;

    int* arr = (int*)malloc(n * sizeof(int));
    if (!arr) {
        return 1;
    }

    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int a, b, c;
    if (scanf("%d %d %d", &a, &b, &c) != 3) return 1;

    exam_q3(arr, n, a, b, c);

    for (int i = 0; i < n; i++) {
        printf("%d ", arr[i]);
    }

    free(arr);
    return 0;
}

// The value of the quadratic function at x.
int transform(int x, int a, int b, int c) {
    return a * x * x + b * x + c;
}

void exam_q3(int* arr, int n, int a, int b, int c) {
    // Since a >= 0, the function goes down while 2ax + b < 0 and up from there on (a == 0: a line, going down if b < 0).
    // So the elements with 2ax + b < 0 (a prefix of the sorted array) give a decreasing run,
    // and the rest give an increasing run. Merge the two runs, starting from the extremum and going outwards.
    int split = 0;
    while (split < n && a > 0 && 2 * a * arr[split] + b < 0) {
        split++;
    }
    int* result = (int*)malloc(n * sizeof(int));
    if (!result) {
        return;
    }
    int left = split - 1; // walks left: its values increase
    int right = split;    // walks right: its values increase
    for (int i = 0; i < n; i++) {
        if (right >= n || (left >= 0 && transform(arr[left], a, b, c) <= transform(arr[right], a, b, c))) {
            result[i] = transform(arr[left], a, b, c);
            left--;
        } else {
            result[i] = transform(arr[right], a, b, c);
            right++;
        }
    }
    for (int i = 0; i < n; i++) {
        arr[i] = result[i];
    }
    free(result);
}
