#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>

#define N 100
#define MAX_LEN 1000

void secret_code(int code[], int n);

int main() {
    int n = 0;
    int code[MAX_LEN] = {0};
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &code[i]);
    }
    secret_code(code, n);
    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%d" : " %d", code[i]);
    }
    printf("\n");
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
