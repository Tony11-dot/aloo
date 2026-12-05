#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int threeSumCount(int nums[], int n);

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
    printf("%d", threeSumCount(nums, n));
    free(nums);
    return 0;
}

void sortAscending(int a[], int len) {
    for (int i = 1; i < len; i++) {            // insertion sort
        int v = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > v) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = v;
    }
}

int threeSumCount(int nums[], int n) {
    sortAscending(nums, n);
    int count = 0;
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;   // this smallest value was already tried
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            int sum = nums[i] + nums[lo] + nums[hi];
            if (sum < 0) lo++;
            else if (sum > 0) hi--;
            else {
                count++;
                lo++;
                hi--;
                while (lo < hi && nums[lo] == nums[lo - 1]) lo++;   // skip repeated middle values
            }
        }
    }
    return count;
}
