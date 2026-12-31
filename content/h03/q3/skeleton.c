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

int winning_tower(int heights[], int n, int b1, int b2, int blocks[2]) {
    // TODO: Complete the function
    // You may use helper functions!

    return 0;
}
