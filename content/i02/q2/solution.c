#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void interview_q2(int a[], int m, int b[], int n);

// Do not change read_values!!!
bool read_values(int arr[], int count) {
    for (int i = 0; i < count; i++) {
        if (scanf("%d", arr + i) != 1) return false;
    }
    return true;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int m, n;
    if (scanf("%d %d", &m, &n) != 2) return 1;
    int* a = malloc((m + n) * sizeof(int));
    int* b = malloc((n + 1) * sizeof(int));
    if (!a || !b) return 1;
    if (!read_values(a, m) || !read_values(b, n)) return 1;
    interview_q2(a, m, b, n);
    for (int i = 0; i < m + n; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%d", a[i]);
    }
    free(a);
    free(b);
    return 0;
}

void interview_q2(int a[], int m, int b[], int n) {
    // fill a from its free end, always placing the largest value that is left
    int i = m - 1;      // last unplaced value of a
    int j = n - 1;      // last unplaced value of b
    for (int pos = m + n - 1; pos >= 0; pos--) {
        if (j < 0 || (i >= 0 && a[i] > b[j])) {
            a[pos] = a[i--];
        } else {
            a[pos] = b[j--];
        }
    }
}
