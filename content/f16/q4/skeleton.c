#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_N 8

int exam_q4(int array[], int n, int target);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, target;
    int array[MAX_N];
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_N) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &array[i]) != 1) return 1;
    }
    if (scanf("%d", &target) != 1) return 1;

    printf("%d", exam_q4(array, n, target));
    return 0;
}

int exam_q4(int array[], int n, int target) {
    // Write your code here (you can change the next line):
    return -1;
}
