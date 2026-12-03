#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define DIGITS 10

int exam_q3(int num, int pattern);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int num, pattern;
    if (scanf("%d %d", &num, &pattern) != 2) return 1;

    printf("%d", exam_q3(num, pattern));
    return 0;
}

int exam_q3(int num, int pattern) {
    // Write your code here (you can change the next line):
    return 0;
}
