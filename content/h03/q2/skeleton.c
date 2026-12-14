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
// Write your code here.
}
