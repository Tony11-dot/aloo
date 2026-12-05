#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_N 12
#define MAX_LEN 20

void exam_q4(char* arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_N) return 1;
    char* arr[MAX_N];
    for (int i = 0; i < n; i++) {
        int len;
        if (scanf("%d", &len) != 1 || len > MAX_LEN) return 1;
        arr[i] = (char*) malloc(len + 1);
        if (!arr[i] || scanf("%s", arr[i]) != 1) return 1;
    }

    exam_q4(arr, n);

    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%s" : " %s", arr[i]);
        free(arr[i]);
    }
    return 0;
}

void exam_q4(char* arr[], int n) {
    // Write your code here (you can change the next line):
    return;
}
