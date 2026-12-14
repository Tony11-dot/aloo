#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int closestRepeat(int nums[], int n);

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
    printf("%d", closestRepeat(nums, n));
    free(nums);
    return 0;
}

int closestRepeat(int nums[], int n) {
int last[2001];               // last[v + 1000]: the last index where v was seen, or -1
for (int v = 0; v < 2001; v++) last[v] = -1;
int best = -1;
for (int j = 0; j < n; j++) {
    int v = nums[j] + 1000;
    if (last[v] >= 0 && (best < 0 || j - last[v] < best)) best = j - last[v];
    last[v] = j;
}
return best;
}
