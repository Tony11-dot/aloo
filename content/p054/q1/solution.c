#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countUniquePerms(int nums[], int n);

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
    printf("%d", countUniquePerms(nums, n));
    free(nums);
    return 0;
}

#define MAX_N 8

// counts the ways to finish a permutation of the sorted values when `placed` positions are already filled
int countFrom(int sorted[], int n, bool used[], int placed) {
    if (placed == n) return 1;   // one complete, different permutation
    int ways = 0;
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        // an equal value just before i that is still unused would give the same permutations: skip i
        if (i > 0 && sorted[i] == sorted[i - 1] && !used[i - 1]) continue;
        used[i] = true;
        ways += countFrom(sorted, n, used, placed + 1);
        used[i] = false;
    }
    return ways;
}

int countUniquePerms(int nums[], int n) {
    int sorted[MAX_N];
    for (int i = 0; i < n; i++) {   // insertion sort of a copy, so equal values are neighbours
        int key = nums[i];
        int j = i - 1;
        while (j >= 0 && sorted[j] > key) {
            sorted[j + 1] = sorted[j];
            j--;
        }
        sorted[j + 1] = key;
    }
    bool used[MAX_N] = {false};
    return countFrom(sorted, n, used, 0);
}
