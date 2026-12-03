#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(char s[], int n, char t[], int m);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr + i) != 1) {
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
    char* s = read_arr(&n);
    if (!s) return 1;
    char* t = read_arr(&m);
    if (!t) {
        free(s);
        return 1;
    }
    printf("%d", exam_q3(s, n, t, m));
    free(s);
    free(t);
    return 0;
}

int exam_q3(char s[], int n, char t[], int m) {
    // Write your code here (you can change the next line):
    return 0;
}
