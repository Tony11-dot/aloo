#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int removeDuplicates(int nums[], int n);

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
    int k = removeDuplicates(nums, n);
    printf("%d", k);
    for (int i = 0; i < k; i++) printf(" %d", nums[i]);
    free(nums);
    return 0;
}

int removeDuplicates(int nums[], int n) {
    int write = 1;   // nums[0..write-1] holds the distinct values found so far
    for (int read = 1; read < n; read++) {
        if (nums[read] != nums[read - 1] || read == 1) {   // a new value
            nums[write] = nums[read];
            write++;
        }
    }
    return write;
}
