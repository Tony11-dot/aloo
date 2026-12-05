#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void exam_q4(int a[], int n, int b[], int m, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, m, k;
    if (scanf("%d", &n) != 1) return 1;
    int* a = (int*) malloc(n * sizeof(int));
    if (!a) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) return 1;
    }
    if (scanf("%d", &m) != 1) return 1;
    int* b = (int*) malloc(m * sizeof(int));
    if (!b) return 1;
    for (int i = 0; i < m; i++) {
        if (scanf("%d", &b[i]) != 1) return 1;
    }
    if (scanf("%d", &k) != 1) return 1;

    // the function prints the result itself
    exam_q4(a, n, b, m, k);

    free(a);
    free(b);
    return 0;
}

// Walks over the merged array without building it. ia and ib are the next cells of a and b,
// and `index` is the position in the merged array of the element we are about to take.
void merge_print(int a[], int ia, int n, int b[], int ib, int m, int k, int index) {
    if (ia == n && ib == m) return;
    int value;
    if (ib == m || (ia < n && a[ia] <= b[ib])) {
        value = a[ia];
        ia++;
    } else {
        value = b[ib];
        ib++;
    }
    if (k > 1 && index % (k - 1) == 0 || k == 1) {
        if (index > 0) printf(" ");   // a space between the printed elements
        printf("%d", value);
    }
    merge_print(a, ia, n, b, ib, m, k, index + 1);
}

void exam_q4(int a[], int n, int b[], int m, int k) {
    merge_print(a, 0, n, b, 0, m, k, 0);
    printf("\n");
}
