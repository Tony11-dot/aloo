#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int smallestDistancePair(int nums[], int n, int k);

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
    printf("%d", smallestDistancePair(nums, n, k));
    free(nums);
    return 0;
}

// how many pairs of the sorted array are at distance at most d
int pairsWithin(int nums[], int n, int d) {
    int count = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        while (nums[right] - nums[left] >= d) left++;   // nums[left..right-1] are all within d of nums[right]
        count += right - left;
    }
    return count;
}

int smallestDistancePair(int nums[], int n, int k) {
    for (int i = 1; i < n; i++) {   // insertion sort
        int key = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > key) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = key;
    }
    int low = 0;                       // the answer is between 0 and the whole range
    int high = nums[n - 1] - nums[0];
    while (low < high) {
        int mid = (low + high) / 2;
        if (pairsWithin(nums, n, mid) >= k) high = mid;   // at least k pairs are within mid: the answer is <= mid
        else low = mid + 1;
    }
    return low;
}
