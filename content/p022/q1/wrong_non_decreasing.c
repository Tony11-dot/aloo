#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int lengthOfLIS(int nums[], int n);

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
    printf("%d", lengthOfLIS(nums, n));
    free(nums);
    return 0;
}

int lengthOfLIS(int nums[], int n) {
    int tails[1000];   // tails[k]: the smallest value an increasing subsequence of length k + 1 can end with
    int len = 0;
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = len;   // first place whose tail is >= nums[i]
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] <= nums[i]) lo = mid + 1;
            else hi = mid;
        }
        tails[lo] = nums[i];    // nums[i] is a better (or equal) ending for length lo + 1
        if (lo == len) len++;   // it extends the longest subsequence so far
    }
    return len;
}
