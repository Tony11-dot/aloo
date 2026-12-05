#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int* arr1, int n1, int* arr2, int n2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n1, n2;
    if (scanf("%d", &n1) != 1) return 1;
    int* arr1 = (int*) malloc((n1 + 1) * sizeof(int));
    if (!arr1) return 1;
    for (int i = 0; i < n1; i++) {
        if (scanf("%d", &arr1[i]) != 1) return 1;
    }
    if (scanf("%d", &n2) != 1) return 1;
    int* arr2 = (int*) malloc((n2 + 1) * sizeof(int));
    if (!arr2) return 1;
    for (int i = 0; i < n2; i++) {
        if (scanf("%d", &arr2[i]) != 1) return 1;
    }

    int result = exam_q4(arr1, n1, arr2, n2);
    printf("%d %d %d", result, n1, n2);
    free(arr1);
    free(arr2);
    return 0;
}

// Look for x among b[0..n-1]; if found, mark that cell with 0 (used) and say so.
bool take(int* b, int n, int x) {
    if (n == 0) return false;
    if (b[n - 1] == x) {
        b[n - 1] = 0;
        return true;
    }
    return take(b, n - 1, x);
}

// Pair every element of a with an unused equal element of b; return the number of pairs.
int count_pairs(int* a, int na, int* b, int nb) {
    if (na == 0) return 0;
    int found = take(b, nb, a[na - 1]) ? 1 : 0;
    if (!found) return count_pairs(a, na - 1, b, nb) - 1;
    return found + count_pairs(a, na - 1, b, nb);
}

int exam_q4(int* arr1, int n1, int* arr2, int n2) {
    int pairs = count_pairs(arr1, n1, arr2, n2);
    if (pairs == n1) return 1;  // every element of arr1 found its own partner in arr2
    if (pairs == n2) return 2;  // every element of arr2 has a partner in arr1
    return 0;
}
