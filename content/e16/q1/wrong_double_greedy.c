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

#define AGOROT_PER_SHEKEL 100
#define NUM_DENOMINATIONS 10

int midterm_quiz_q1(double amount) {
    // Work in whole agorot. amount * 100 can land just below the true integer
    // (2.3 * 100 is 229.99999999999997 in a double), so round to the nearest
    // integer instead of truncating.
    double values[NUM_DENOMINATIONS] = {200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.1};
    int count = 0;
    for (int i = 0; i < NUM_DENOMINATIONS; i++) {
        while (amount >= values[i]) {
            amount -= values[i];
            count++;
        }
    }
    return count;
}
