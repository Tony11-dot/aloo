#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

long long midterm_quiz_q1(int n, int b);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, b;
    if (scanf("%d %d", &n, &b) != 2) {
        return 1;
    }
    printf("%lld", midterm_quiz_q1(n, b));
    return 0;
}

#define DECIMAL 10

long long midterm_quiz_q1(int n, int b) {
    // n % b is the lowest base-b digit, n / b drops it. The digits therefore
    // come out right-to-left, so each one is placed at the next decimal
    // position: 1, 10, 100, ... (a long long: the result exceeds int range).
    long long result = 0;
    long long place = 1;
    while (n >= b) {
        result += (n % b) * place;
        place *= DECIMAL;
        n /= b;
    }
    return result;
}
