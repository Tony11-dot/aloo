#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(double amount);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    double amount;
    if (scanf("%lf", &amount) != 1) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(amount));
    return 0;
}

int midterm_quiz_q1(double amount) {
    // Write your code here (you can change the next line):
    return 0;
}
