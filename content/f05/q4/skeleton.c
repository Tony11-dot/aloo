#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int n, int bad);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n, bad;
    if (scanf("%d %d", &n, &bad) != 2) return 1;
    printf("%d", exam_q4(n, bad));
    return 0;
}

int exam_q4(int n, int bad) {
    // Write your code here (you can change the next line):
    return 0;
}
