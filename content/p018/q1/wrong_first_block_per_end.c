#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int subarraySum(int nums[], int n, int k);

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
    printf("%d", subarraySum(nums, n, k));
    free(nums);
    return 0;
}

int subarraySum(int nums[], int n, int k) {
    int prefix[1001];   // prefix[j] = nums[0] + ... + nums[j-1]
    prefix[0] = 0;
    for (int j = 0; j < n; j++) prefix[j + 1] = prefix[j] + nums[j];
    int count = 0;
    for (int j = 1; j <= n; j++) {
        for (int i = 0; i < j; i++) {                  // the block i..j-1
            if (prefix[j] - prefix[i] == k) { count++; break; }
        }
    }
    return count;
}
