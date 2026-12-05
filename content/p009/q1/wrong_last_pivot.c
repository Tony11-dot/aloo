#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int pivotIndex(int nums[], int n);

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
    printf("%d", pivotIndex(nums, n));
    free(nums);
    return 0;
}

int pivotIndex(int nums[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += nums[i];
    int left = 0;                           // sum of nums[0..i-1]
    for (int i = n - 1; i >= 0; i--) {
        left = total - nums[i] - left;
        if (left == total - left - nums[i]) return i;   // right sum = total - left - nums[i]
        left += nums[i];
    }
    return -1;
}
