#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 2
#define UNSET -2

void exam_q2(int cumsum[], int n, int sum, int indices[N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, sum;
    if (scanf("%d", &n) != 1) return 1;
    int* cumsum = (int*) malloc(n * sizeof(int));
    int* copy = (int*) malloc(n * sizeof(int));
    if (!cumsum || !copy) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &cumsum[i]) != 1) return 1;
        copy[i] = cumsum[i];
    }
    if (scanf("%d", &sum) != 1) return 1;
    int indices[N] = {UNSET, UNSET};

    exam_q2(cumsum, n, sum, indices);

    // Several answers can be correct, so the program checks yours. The sum of the cells l..r of arr is
    // cumsum[r] minus cumsum[l - 1] (or 0 when l = 0). It prints "found K" when your range is one of the K
    // correct ranges, "none" when you wrote -1 and -1 and there is no range with that sum,
    // "changed" when cumsum is not what it was, and "wrong" otherwise.
    bool same = true;
    for (int i = 0; i < n; i++) {
        if (cumsum[i] != copy[i]) same = false;
    }
    int ranges = 0;
    for (int l = 0; l < n; l++) {
        for (int r = l; r < n; r++) {
            if (copy[r] - (l > 0 ? copy[l - 1] : 0) == sum) ranges++;
        }
    }
    int l = indices[0], r = indices[N - 1];
    if (!same) {
        printf("changed");
    } else if (l == -1 && r == -1 && ranges == 0) {
        printf("none");
    } else if (l >= 0 && l <= r && r < n && copy[r] - (l > 0 ? copy[l - 1] : 0) == sum) {
        printf("found %d", ranges);
    } else {
        printf("wrong");
    }
    free(cumsum);
    free(copy);
    return 0;
}

// The sum of arr[0 .. l - 1], read from the cumulative sums.
int sum_before(int cumsum[], int l) {
    return l == 0 ? 0 : cumsum[l - 1];
}

void exam_q2(int cumsum[], int n, int sum, int indices[N]) {
    // Two pointers over the cumulative sums: the sum of arr[l..r] is cumsum[r] - sum_before(l).
    // arr has no negative numbers, so the range sum only grows with r and only shrinks with l.
    int l = 0;
    for (int r = 0; r < n; r++) {
        while (l <= r && cumsum[r] - sum_before(cumsum, l) > sum) {
            l++;                                  // too big: drop the left end
        }
        if (l <= r && cumsum[r] - sum_before(cumsum, l) == sum) {
            indices[0] = l;
            indices[N - 1] = r + 1;
            return;
        }
    }
    indices[0] = -1;
    indices[N - 1] = -1;
}
