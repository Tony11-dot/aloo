#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void slidingWindowMax(int nums[], int n, int k, int result[]);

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
    int* result = malloc((n - k + 1) * sizeof(int));
    if (!result) return 1;
    slidingWindowMax(nums, n, k, result);
    for (int i = 0; i < n - k + 1; i++) {
        if (i > 0) printf(" ");
        printf("%d", result[i]);
    }
    free(nums);
    free(result);
    return 0;
}

void slidingWindowMax(int nums[], int n, int k, int result[]) {
    int queue[1500];    // indices of window values, from the largest to the smallest
    int head = 0, tail = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && nums[queue[tail - 1]] <= nums[i]) tail--;   // smaller values can never be a maximum again
        queue[tail++] = i;
        if (queue[head] <= i - k) head++;                                  // the front left the window
        if (i >= k - 1) result[i - k + 1] = nums[queue[head]];
    }
}
