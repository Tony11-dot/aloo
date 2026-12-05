#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <math.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

double exam_q2(double arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    double* arr = (double*) malloc((n + 1) * sizeof(double));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%lf", &arr[i]) != 1) return 1;
    }

    printf("%.2f", exam_q2(arr, n));
    free(arr);
    return 0;
}

// Are two doubles the same, up to the tiny error of the computation?
bool same(double a, double b) {
    double diff = a - b;
    if (diff < 0) diff = -diff;
    double size = b < 0 ? -b : b;
    return diff <= 1e-9 * size;
}

double exam_q2(double arr[], int n) {
    if (n == 2) {
        // {a, a * ratio^2}: the missing term is the geometric mean
        return pow(arr[0] * arr[1], 0.5);
    }
    // The ratio of two neighbours is the real ratio, except next to the gap (it is squared there).
    // The gap can disturb only one of the two end pairs, so the other one is exact.
    double first_pair = arr[1] / arr[0];
    double last_pair = arr[n - 1] / arr[n - 2];
    bool growing = arr[n - 1] >= arr[0];
    double ratio;
    if (growing) {
        ratio = first_pair < last_pair ? first_pair : last_pair;
    } else {
        ratio = first_pair > last_pair ? first_pair : last_pair;
    }

    // Binary search for the first index whose value is NOT arr[0] * ratio^i:
    // before the missing term every value is as expected, from there on they are shifted.
    int low = 1;
    int high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (same(arr[mid], arr[0] * pow(ratio, mid))) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    // The missing term comes right after arr[low - 1].
    return (arr[low - 1] + arr[low]) / 2.0;
}
