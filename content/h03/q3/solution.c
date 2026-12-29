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

int min(int a, int b) {
    return a < b ? a : b;
}

int winning_tower(int heights[], int n, int b1, int b2, int blocks[2]) {
    int most = b1 + 2 * b2;             // every height up to this one can be built: b1 >= 1 covers an odd one
    int low = 0, high = n - 1, best = 0;
    while (low <= high) {               // binary search: the last legal height that is at most `most`
        int mid = low + (high - low) / 2;
        if (heights[mid] <= most) {
            best = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    int height = heights[best];
    blocks[1] = min(b2, height / 2);    // as many two-unit blocks as fit: the fewest blocks in all
    blocks[0] = height - 2 * blocks[1];
    return height;
}
