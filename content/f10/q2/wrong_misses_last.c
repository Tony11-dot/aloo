#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

// Given: the 2-boost of a positive number, the number of times 2 appears in its
// prime factorization (assume this function runs in O(1) time). Do not change it.
int boost2(int num) {
    int count = 0;
    while (num % 2 == 0) {
        num /= 2;
        count++;
    }
    return count;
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

    printf("%d", exam_q2(arr, n, x));
    free(arr);
    return 0;
}

// Is (boost2(a), a) smaller than (boost2(b), b)? The array is sorted by this order.
bool comes_before(int a, int b) {
    int boost_a = boost2(a);
    int boost_b = boost2(b);
    return boost_a < boost_b || (boost_a == boost_b && a < b);
}

int exam_q2(int arr[], int n, int x) {
    int low = 0;
    int high = n - 2;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == x) {
            return mid;
        }
        if (comes_before(arr[mid], x)) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}
