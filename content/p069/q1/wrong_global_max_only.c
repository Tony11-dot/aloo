#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int trap(int height[], int n);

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
    printf("%d", trap(height, n));
    free(height);
    return 0;
}

int trap(int height[], int n) {
int mx = 0, water = 0;
for (int k = 0; k < n; k++) if (height[k] > mx) mx = height[k];
int first = 0, last = n - 1;
while (first < n && height[first] == 0) first++;
while (last >= 0 && height[last] == 0) last--;
for (int k = first + 1; k < last; k++) water += mx - height[k];
return water;
}
