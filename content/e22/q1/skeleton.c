#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int day1, int month1, int day2, int month2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int day1, month1, day2, month2;
    if (scanf("%d %d %d %d", &day1, &month1, &day2, &month2) != 4) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(day1, month1, day2, month2));
    return 0;
}

int midterm_quiz_q1(int day1, int month1, int day2, int month2) {
    // Write your code here (you can change the next line):
    return 0;
}
