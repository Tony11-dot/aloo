#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int firstMissingPositive(int nums[], int n);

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
    printf("%d", firstMissingPositive(nums, n));
    free(nums);
    return 0;
}

int firstMissingPositive(int nums[], int n) {
for (int v = 0; v <= n + 1; v++) {
    int found = 0;
    for (int i = 0; i < n && !found; i++) if (nums[i] == v) found = 1;
    if (!found) return v;
    if (v > 3000) break;
}
return n + 1;
}
