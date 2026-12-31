#include <stdio.h>
#include <stdlib.h>

#define N 100

void secret_code(int code[], int n);

// DO NOT CHANGE MAIN
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    int *code = malloc(n * sizeof(int));
    if (code == NULL) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", code + i) != 1) {
            free(code);
            return 0;
        }
    }
    secret_code(code, n);
    for (int i = 0; i < n-1; i++) {
        printf("%d ", code[i]);
    }
    printf("%d\n", code[n-1]);
    free(code);
    return 0;
}

void secret_code(int code[], int n) {
    int count[N + 1] = {0};             // the histogram: count[v] = how many times v is in the old code
    for (int i = 0; i < n; i++) {
        count[code[i]]++;
    }
    int k = 0;
    for (int w = 0; w <= N; w++) {      // rising: the new value w answers each old value N - w
        for (int c = 0; c < count[N - w]; c++) {
            code[k] = w;
            k++;
        }
    }
}
