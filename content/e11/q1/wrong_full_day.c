#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int h1, int m1, int h2, int m2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int h1, m1, h2, m2;
    if (scanf("%d:%d %d:%d", &h1, &m1, &h2, &m2) != 4) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(h1, m1, h2, m2));
    return 0;
}

#define MINUTES_PER_HOUR 60
#define MINUTES_PER_DAY (24 * MINUTES_PER_HOUR)

int midterm_quiz_q1(int h1, int m1, int h2, int m2) {
    // Turn both times into "minutes since midnight" and subtract. Adding a
    // full day before taking % keeps the value non-negative: in C, the
    // result of % on a negative number is negative.
    int start = h1 * MINUTES_PER_HOUR + m1;
    int end = h2 * MINUTES_PER_HOUR + m2;
    if (end <= start) {
        end += MINUTES_PER_DAY;
    }
    return end - start;
}
