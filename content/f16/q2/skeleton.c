#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 30

int exam_q2(char* arr[], int n);

// The length of a string (used only by the checker in main).
int checker_len(char* s) {
    int len = 0;
    while (s[len] != '\0') len++;
    return len;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = (char**) malloc(n * sizeof(char*));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        arr[i] = (char*) malloc(MAX_LEN + 1);
        if (!arr[i] || scanf("%30s", arr[i]) != 1) return 1;
    }

    int index = exam_q2(arr, n);

    // Several indices can be correct, so the program checks your answer. It prints "OK" and the
    // number of correct indices when yours is one of them, and "WRONG" otherwise.
    int correct = 0;
    for (int i = 1; i < n; i++) {
        if (checker_len(arr[i - 1]) < checker_len(arr[i])) correct++;
    }
    if (index >= 1 && index < n && checker_len(arr[index - 1]) < checker_len(arr[index])) {
        printf("OK %d", correct);
    } else {
        printf("WRONG");
    }
    for (int i = 0; i < n; i++) free(arr[i]);
    free(arr);
    return 0;
}

int exam_q2(char* arr[], int n) {
    // Write your code here (you can change the next line):
    return 0;
}
