#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void moveZeroes(int nums[], int n);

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
    moveZeroes(nums, n);
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", nums[i]);
    }
    free(nums);
    return 0;
}

void moveZeroes(int nums[], int n) {
    int write = 0;   // next free cell at the front
    for (int i = 0; i < n; i++) {
        if (nums[i] != 0) nums[write++] = nums[i];   // keep the non-zero values in order
    }
    while (write < n - 1) nums[write++] = 0;             // the rest are zeroes
}
