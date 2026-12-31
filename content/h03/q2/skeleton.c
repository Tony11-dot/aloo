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
    // TODO: Complete the function
    // You may use helper functions!

    return;
}
