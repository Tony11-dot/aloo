#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q1(int h[], int n);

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
    int* h = read_arr(&n);
    if (!h) return 1;
    printf("%d", interview_q1(h, n));
    free(h);
    return 0;
}

int interview_q1(int h[], int n) {
    int left = 0;
    int right = n - 1;
    int best = 0;
    while (left < right) {
        int low = h[left] < h[right] ? h[left] : h[right];
        int area = (right - left) * low;
        if (area > best) best = area;
        // the shorter wall limits every tank that keeps it, and narrower tanks only get worse: drop it
        if (h[left] < h[right]) {
            left++;
        } else {
            right--;
        }
    }
    return best;
}
