#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minSubArrayLen(int nums[], int n, int target);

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
    printf("%d", minSubArrayLen(nums, n, target));
    free(nums);
    return 0;
}

int minSubArrayLen(int nums[], int n, int target) {
    int best = n + 1;   // longer than any block: "nothing found yet"
    int sum = 0;        // sum of the window nums[left..right]
    int left = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target) {                       // the window is big enough: try to shrink it
            if (right - left + 1 < best) best = right - left + 1;
            sum -= nums[left];
            left++;
        }
    }
    return best > n ? 0 : best;
}
