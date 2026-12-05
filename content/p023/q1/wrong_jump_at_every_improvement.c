#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int jump(int nums[], int n);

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
    printf("%d", jump(nums, n));
    free(nums);
    return 0;
}

int jump(int nums[], int n) {
    int jumps = 0;
    int roundEnd = 0;   // the farthest cell reachable with `jumps` jumps
    int farthest = 0;   // the farthest cell reachable with `jumps + 1` jumps
    for (int i = 0; i < n - 1; i++) {
        if (i + nums[i] > farthest) farthest = i + nums[i];
        if (i == roundEnd && farthest > i + 1) {   // we must jump now to go beyond this round
            jumps++;
            roundEnd = farthest;
        }
    }
    return jumps;
}
