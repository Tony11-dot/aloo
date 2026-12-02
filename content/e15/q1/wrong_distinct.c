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

int midterm_quiz_q1(int n) {
    // Trial division: divide out every factor d as many times as it divides n.
    // When d divides n here, d is prime: its own prime factors were already removed.
    int sum = 0;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            sum += d;
        }
        while (n % d == 0) {
            n /= d;
        }
    }
    // If something is left, it is one last prime factor larger than every d tried
    // (n cannot have two prime factors larger than its square root).
    if (n > 1) {
        sum += n;
    }
    return sum;
}
