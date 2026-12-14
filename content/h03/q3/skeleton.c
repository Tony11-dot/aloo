#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>

#define MAX_LEN 2000

int winning_tower(int heights[], int n, int b1, int b2, int blocks[2]);

int main() {
    int n = 0, b1 = 0, b2 = 0;
    int heights[MAX_LEN] = {0};
    int blocks[2] = {0};
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &heights[i]);
    }
    scanf("%d %d", &b1, &b2);
    int height = winning_tower(heights, n, b1, b2, blocks);
    printf("Built tower of height %d with %d one unit blocks and %d two unit blocks\n", height, blocks[0], blocks[1]);
    return 0;
}

int winning_tower(int heights[], int n, int b1, int b2, int blocks[2]) {
// Write your code here.
return 0;
}
