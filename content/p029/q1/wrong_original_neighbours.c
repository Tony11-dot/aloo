#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxCoins(int nums[], int n);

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
    printf("%d", maxCoins(nums, n));
    free(nums);
    return 0;
}

#define W 42   // up to 40 balloons plus the two imaginary edge balloons

int maxCoins(int nums[], int n) {
    int vals[W];                      // vals[1..n] are the balloons, vals[0] and vals[n+1] are 1
    vals[0] = 1;
    vals[n + 1] = 1;
    for (int i = 0; i < n; i++) vals[i + 1] = nums[i];
    int best[W * W] = {0};            // best[l * W + r]: most coins from bursting everything in l..r
    for (int len = 1; len <= n; len++) {
        for (int l = 1; l + len - 1 <= n; l++) {
            int r = l + len - 1;
            int top = 0;
            for (int last = l; last <= r; last++) {   // the balloon burst last in l..r
                int coins = vals[last - 1] * vals[last] * vals[last + 1] + best[l * W + (last - 1)] + best[(last + 1) * W + r];
                if (coins > top) top = coins;
            }
            best[l * W + r] = top;
        }
    }
    return best[1 * W + n];
}
