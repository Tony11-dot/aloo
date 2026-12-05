#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int splitArray(int nums[], int n, int k);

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
    int* nums = read_arr(&n);
    if (!nums) return 1;
    int k;
    if (scanf("%d", &k) != 1) return 1;
    printf("%d", splitArray(nums, n, k));
    free(nums);
    return 0;
}

// Can the array be cut into at most k blocks, each with sum <= limit? (limit is at least the largest element)
bool canSplit(int nums[], int n, int k, int limit) {
    int blocks = 1;
    int load = 0;
    for (int i = 0; i < n; i++) {
        if (load + nums[i] > limit) {   // does not fit in the current block: start a new one
            blocks++;
            load = nums[i];
        } else {
            load += nums[i];
        }
    }
    return blocks <= k;
}

int splitArray(int nums[], int n, int k) {
    int lo = 0, hi = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] > lo) lo = nums[i];   // no limit below the largest element can work
        hi += nums[i];                    // one block holds everything
    }
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (canSplit(nums, n, k, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
