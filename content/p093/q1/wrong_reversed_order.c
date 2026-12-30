#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void sortColors(int nums[], int n);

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
    sortColors(nums, n);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", nums[i]);
    }
    free(nums);
    return 0;
}

void sortColors(int nums[], int n) {
    int c0=0, c1=0, c2=0;
    for (int i=0;i<n;i++){ if(nums[i]==0)c0++; else if(nums[i]==1)c1++; else c2++; }
    int i=0;
    while (c2-->0) nums[i++]=2;                        // BUG: writes 2s, then 1s, then 0s (descending)
    while (c1-->0) nums[i++]=1;
    while (c0-->0) nums[i++]=0;
}
