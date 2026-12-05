#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define UNSET -2

int exam_q2(int a[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* a = (int*) malloc(n * sizeof(int));
    if (!a) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) return 1;
    }

    int index = exam_q2(a, n);

    // Several indices can be correct, so the program checks your answer. It prints "found K" (K is the number
    // of correct indices) when yours is one of them, "none" when you returned -1 and there is no correct index,
    // and "wrong" otherwise.
    long long total = 0;
    for (int i = 0; i < n; i++) total += a[i];
    int correct = 0;
    long long left = 0;
    bool yours = false;
    for (int i = 0; i < n; i++) {
        if (left == total - left - a[i]) {
            correct++;
            if (i == index) yours = true;
        }
        left += a[i];
    }
    if (index == -1 && correct == 0) {
        printf("none");
    } else if (yours) {
        printf("found %d", correct);
    } else {
        printf("wrong");
    }
    free(a);
    return 0;
}

int exam_q2(int a[], int n) {
    long long total = 0;                      // the sum of the whole array
    for (int i = 0; i < n; i++) {
        total += a[i];
    }

    long long left = 0;                       // the sum of the cells before i
    for (int i = 0; i < n - 1; i++) {
        long long right = total - left - a[i];    // the sum of the cells after i
        if (left == right) return i;
        left += a[i];
    }
    return -1;
}
