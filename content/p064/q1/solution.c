#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxSubArray(int nums[], int n);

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
    printf("%d", maxSubArray(nums, n));
    free(nums);
    return 0;
}

int maxSubArray(int nums[], int n) {
int best = nums[0], here = nums[0];   // here: the best sum of a stretch that ends at i
for (int i = 1; i < n; i++) {
    here = here + nums[i] > nums[i] ? here + nums[i] : nums[i];
    if (here > best) best = here;
}
return best;
}
