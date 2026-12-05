#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int largestRectangleArea(int heights[], int n);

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
    int* heights = read_arr(&n);
    if (!heights) return 1;
    printf("%d", largestRectangleArea(heights, n));
    free(heights);
    return 0;
}

int largestRectangleArea(int heights[], int n) {
    int stack[1001];   // indices of bars with increasing heights, whose rectangles may still grow to the right
    int top = 0;
    int best = 0;
    for (int i = 0; i <= n; i++) {
        int h = i < n ? heights[i] : 0;   // a virtual bar of height 0 at the end pops everything
        while (top > 0 && heights[stack[top - 1]] >= h) {
            int height = heights[stack[--top]];                  // this bar cannot extend further right than i
            int left = top > 0 ? stack[top - 1] + 1 : 0;         // ... nor further left than the previous lower bar
            int area = height * (i - left - 1);
            if (area > best) best = area;
        }
        stack[top++] = i;
    }
    return best;
}
