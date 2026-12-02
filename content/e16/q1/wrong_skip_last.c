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
    int agorot = (int)(amount * AGOROT_PER_SHEKEL + 0.5);
    // The denominations in agorot, largest first. For this set, taking the
    // largest denomination that fits, as many times as it fits, is optimal.
    int values[NUM_DENOMINATIONS] = {20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 10};
    int count = 0;
    for (int i = 0; i < NUM_DENOMINATIONS - 1; i++) {
        count += agorot / values[i];
        agorot %= values[i];
    }
    return count;
}
