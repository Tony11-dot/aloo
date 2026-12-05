#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int combinationSum(int nums[], int n, int target);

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
    int target;
    if (scanf("%d", &target) != 1) return 1;
    printf("%d", combinationSum(nums, n, target));
    free(nums);
    return 0;
}

// Combinations of nums[start..n-1] (each usable many times) that sum to exactly remaining.
int countWays(int nums[], int n, int start, int remaining) {
    if (remaining == 0) return 1;   // one complete combination
    int ways = 0;
    for (int i = start; i < n; i++) {
        if (nums[i] <= remaining) {
            ways += countWays(nums, n, i + 1, remaining - nums[i]);   // use nums[i]; may use it again, never an earlier number
        }
    }
    return ways;
}

int combinationSum(int nums[], int n, int target) {
    return countWays(nums, n, 0, target);
}
