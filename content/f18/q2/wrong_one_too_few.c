#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

double exam_q2(double arr[], int n, int k, double x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, k;
    double x;
    if (scanf("%d", &n) != 1) return 1;
    double* arr = (double*) malloc(n * sizeof(double));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%lf", &arr[i]) != 1) return 1;
    }
    if (scanf("%d %lf", &k, &x) != 2) return 1;

    // the sum is printed with one digit after the point
    printf("%.1f", exam_q2(arr, n, k, x));
    free(arr);
    return 0;
}

// The distance between two numbers (no fabs: it is not allowed here).
double dist(double a, double b) {
    double d = a - b;
    return d < 0 ? -d : d;
}

// The index of the number closest to x: a binary search that stops with two neighbours.
int closest_index(double arr[], int n, double x) {
    int low = 0, high = n - 1;
    while (low < high - 1) {
        int mid = (low + high) / 2;
        if (arr[mid] < x) low = mid;
        else high = mid;
    }
    return dist(arr[low], x) < dist(arr[high], x) ? low : high;
}

double exam_q2(double arr[], int n, int k, double x) {
    // The k closest numbers form a block of k consecutive cells around the closest one.
    // Grow the block from the closest cell, each time with the closer of its two neighbours.
    int start = closest_index(arr, n, x);
    int left = start - 1, right = start + 1;
    double sum = dist(arr[start], x);
    for (int taken = 1; taken < k - 1; taken++) {
        bool take_left;
        if (left < 0) take_left = false;
        else if (right >= n) take_left = true;
        else take_left = dist(arr[left], x) < dist(arr[right], x);
        if (take_left) {
            sum += dist(arr[left], x);
            left--;
        } else {
            sum += dist(arr[right], x);
            right++;
        }
    }
    return sum;
}
