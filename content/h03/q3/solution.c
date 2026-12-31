#include <stdio.h>
#include <stdlib.h>

int winning_tower(int heights[], int n, int b1, int b2, int blocks[2]);

// DO NOT CHANGE MAIN
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    int *heights = malloc(n * sizeof(int));
    if (heights == NULL) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", heights + i) != 1) {
            free(heights);
            return 0;
        }
    }
    int b1, b2;
    if (scanf("%d%d", &b1, &b2) != 2) {
        free(heights);
        return 0;
    }
    int blocks[2];
    int res = winning_tower(heights, n, b1, b2, blocks);
    printf("Built tower of height %d with %d one "
           "unit blocks and %d two unit blocks\n", res, blocks[0], blocks[1]);
    free(heights);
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
