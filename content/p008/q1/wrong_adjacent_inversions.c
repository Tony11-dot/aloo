#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int heightChecker(int heights[], int n);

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
    printf("%d", heightChecker(heights, n));
    free(heights);
    return 0;
}

#define MAX_HEIGHT 100

int heightChecker(int heights[], int n) {
    int count[MAX_HEIGHT + 1] = {0};
    for (int i = 0; i < n; i++) count[heights[i]]++;   // counting sort table
    int mismatches = 0;
    int h = 1;                                         // the height the sorted line has now
    for (int i = 0; i < n; i++) {
        while (count[h] == 0) h++;                     // next height that is still unused
        if (i > 0 && heights[i] < heights[i - 1]) mismatches++;
        count[h]--;
    }
    return mismatches;
}
