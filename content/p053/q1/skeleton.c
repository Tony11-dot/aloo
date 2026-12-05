#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int lcsLength(char a[], int n, char b[], int m);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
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
    char* a = read_arr(&n);
    if (!a) return 1;
    int m;
    char* b = read_arr(&m);
    if (!b) return 1;
    printf("%d", lcsLength(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

int lcsLength(char a[], int n, char b[], int m) {
    // Write your code here (you can change the next line):
    return 0;
}
