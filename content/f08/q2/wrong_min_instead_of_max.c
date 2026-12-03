#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int a[], int n, int b[], int m);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n, m;
    int* a = read_arr(&n);
    if (!a) return 1;
    int* b = read_arr(&m);
    if (!b) {
        free(a);
        return 1;
    }
    printf("%d", exam_q2(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

#define NEG_INF -2000000000

// The k-th smallest (k starts at 1) among all the elements of a and b. Requires n <= m.
// We search how many elements i of the first k come from a (the other k - i come from b).
int kth_smallest(int a[], int n, int b[], int m, int k) {
    if (n > m) {
        return kth_smallest(b, m, a, n, k);
    }
    int low = k > m ? k - m : 0;
    int high = k < n ? k : n;
    while (low < high) {
        int i = low + (high - low) / 2; // take i elements from a and j = k - i from b
        int j = k - i;
        if (a[i] < b[j - 1]) {
            low = i + 1; // a[i] is among the k smallest: take more from a
        } else {
            high = i;
        }
    }
    int last_a = low > 0 ? a[low - 1] : NEG_INF;
    int last_b = k - low > 0 ? b[k - low - 1] : NEG_INF;
    return last_a > last_b ? last_b : last_a;
}

int exam_q2(int a[], int n, int b[], int m) {
    // the lower median of n + m elements is the ((n + m + 1) / 2)-th smallest
    return kth_smallest(a, n, b, m, (n + m + 1) / 2);
}
