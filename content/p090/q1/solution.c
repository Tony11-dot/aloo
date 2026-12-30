#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxProduct(int nums[], int n);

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
    printf("%d", maxProduct(nums, n));
    free(nums);
    return 0;
}

int maxProduct(int nums[], int n) {
    int best = nums[0], curMax = nums[0], curMin = nums[0];
    for (int i = 1; i < n; i++) {
        int x = nums[i];
        if (x < 0) {                 // a negative flips which running product is larger
            int t = curMax; curMax = curMin; curMin = t;
        }
        int extMax = curMax * x, extMin = curMin * x;
        curMax = x > extMax ? x : extMax;   // x alone restarts the run
        curMin = x < extMin ? x : extMin;
        if (curMax > best) best = curMax;
    }
    return best;
}
