#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(n));
    return 0;
}

#define BASE 10
#define HAPPY_END 1
#define UNHAPPY_MARK 4
#define NOT_HAPPY -1

int square_digit_sum(int x) {
    int sum = 0;
    while (x > 0) {
        int digit = x % BASE;
        sum += digit * digit;
        x /= BASE;
    }
    return sum;
}

int midterm_quiz_q1(int n) {
    // Follow the process. A happy number reaches 1, an unhappy one is sure to
    // reach 4, so the loop always stops.
    int steps = 1;
    while (n != HAPPY_END) {
        if (n == UNHAPPY_MARK) {
            return NOT_HAPPY;
        }
        n = square_digit_sum(n);
        steps++;
    }
    return steps;
}
