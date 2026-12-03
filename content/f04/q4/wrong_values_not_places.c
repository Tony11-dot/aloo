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

#define RANGE (ARR_MAX - ARR_MIN + 1)

// counts[v - ARR_MIN] = how many of arr[0..i-1] are equal to v.
// For arr[i], every earlier element equal to x - arr[i] makes one pair.
int count_pairs(int* arr, int i, int n, int x, int counts[RANGE]) {
    if (i == n) {
        return 0;
    }
    int partner = x - arr[i];
    int pairs = 0;
    if (partner >= ARR_MIN && partner <= ARR_MAX) {
        pairs = counts[partner - ARR_MIN] > 0;
    }
    counts[arr[i] - ARR_MIN]++; // only after the check: an element is not paired with itself
    return pairs + count_pairs(arr, i + 1, n, x, counts);
}

int exam_q4(int* arr, int n, int x) {
    int counts[RANGE] = {0};
    return count_pairs(arr, 0, n, x, counts);
}
