#include <stdio.h>

#define SEGMENTS 13
#define MAX_HEIGHT 1000

int main() {
    int height[SEGMENTS] = {0};
    for (int i = 0; i < SEGMENTS; i++) {
        scanf("%d", &height[i]);
        if (height[i] < 0 || height[i] >= MAX_HEIGHT) {
            printf("Error!\n");
            return 0;
        }
    }
    int left_max[SEGMENTS] = {0}, right_max[SEGMENTS] = {0};    // the highest peak up to i, from each side
    left_max[0] = height[0];
    for (int i = 1; i < SEGMENTS; i++) {
        left_max[i] = left_max[i - 1] > height[i] ? left_max[i - 1] : height[i];
    }
    right_max[SEGMENTS - 1] = height[SEGMENTS - 1];
    for (int i = SEGMENTS - 2; i >= 0; i--) {
        right_max[i] = right_max[i + 1] > height[i] ? right_max[i + 1] : height[i];
    }
    int total = 0;
    for (int i = 0; i < SEGMENTS; i++) {     // the water stands at the lower of the two peaks around i
        int level = left_max[i] < right_max[i] ? left_max[i] : right_max[i];
        total += level - height[i];
    }
    printf("Total water: %d liters\n", total);
    return 0;
}
