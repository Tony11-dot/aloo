#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int maxArea(int height[], int n);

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
    int* height = read_arr(&n);
    if (!height) return 1;
    printf("%d", maxArea(height, n));
    free(height);
    return 0;
}

int maxArea(int height[], int n) {
int a = 0, b = 1;
if (height[b] > height[a]) { a = 1; b = 0; }
for (int k = 2; k < n; k++) {
    if (height[k] > height[a]) { b = a; a = k; }
    else if (height[k] > height[b]) b = k;
}
int d = a > b ? a - b : b - a;
return d * (height[a] < height[b] ? height[a] : height[b]);
}
