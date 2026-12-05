#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int findContentChildren(int g[], int n, int s[], int m);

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
    int* g = read_arr(&n);
    if (!g) return 1;
    int m;
    int* s = read_arr(&m);
    if (!s) return 1;
    printf("%d", findContentChildren(g, n, s, m));
    free(g);
    free(s);
    return 0;
}

void sortAscending(int a[], int len) {
    for (int i = 1; i < len; i++) {            // insertion sort
        int v = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > v) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = v;
    }
}

int findContentChildren(int g[], int n, int s[], int m) {
    sortAscending(g, n);
    sortAscending(s, m);
    int child = 0;                             // the least greedy child who is still waiting
    for (int cookie = 0; cookie < m && child < n; cookie++) {
        if (s[cookie] >= g[child]) child++;    // this cookie makes that child happy
    }
    return child;
}
