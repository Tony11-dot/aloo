#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int longestConsecutive(int nums[], int n);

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
    printf("%d", longestConsecutive(nums, n));
    free(nums);
    return 0;
}

int longestConsecutive(int nums[], int n) {
// merge sort, then walk the sorted numbers
int* tmp = malloc(n * sizeof(int));
if (!tmp) return 0;
for (int width = 1; width < n; width *= 2) {
    for (int lo = 0; lo < n; lo += 2 * width) {
        int mid = lo + width < n ? lo + width : n, hi = lo + 2 * width < n ? lo + 2 * width : n;
        int a = lo, b = mid, k = lo;
        while (a < mid && b < hi) tmp[k++] = nums[a] <= nums[b] ? nums[a++] : nums[b++];
        while (a < mid) tmp[k++] = nums[a++];
        while (b < hi) tmp[k++] = nums[b++];
    }
    for (int i = 0; i < n; i++) nums[i] = tmp[i];
}
free(tmp);
int best = 1, run = 1;
for (int i = 1; i < n; i++) {
    if (nums[i] == nums[i - 1]) continue;                    // a repeat
    if ((long long)nums[i] == (long long)nums[i - 1] + 1) run++;
    else run = 1;
    if (run > best) best = run;
}
return best;
}
