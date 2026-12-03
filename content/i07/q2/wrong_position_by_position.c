#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q2(char a[], int n, char b[], int m);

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

    int n, m;
    char* a = read_arr(&n);
    if (!a) return 1;
    char* b = read_arr(&m);
    if (!b) {
        free(a);
        return 1;
    }
    printf("%d", interview_q2(a, n, b, m));
    free(a);
    free(b);
    return 0;
}

#define MAX_LEN 200

int min3(int x, int y, int z) {
    int smallest = x;
    if (y < smallest) smallest = y;
    if (z < smallest) smallest = z;
    return smallest;
}

int interview_q2(char a[], int n, char b[], int m) {
    int diff = 0;
    int common = n < m ? n : m;
    for (int i = 0; i < common; i++) {
        if (a[i] != b[i]) diff++;
    }
    return diff + (n > m ? n - m : m - n);   // compares letter by letter, never shifts
}
