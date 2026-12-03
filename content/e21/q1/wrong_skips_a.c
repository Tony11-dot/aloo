#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int a, int b);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int a, b;
    if (scanf("%d %d", &a, &b) != 2) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(a, b));
    return 0;
}

// Sum of the decimal digits of n (n > 0).
int digit_sum(int n) {
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}

int midterm_quiz_q1(int a, int b) {
    // A number is a Harshad number when the sum of its digits divides it.
    int count = 0;
    for (int n = a + 1; n <= b; n++) {
        if (n % digit_sum(n) == 0) {
            count++;
        }
    }
    return count;
}
