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

// Returns true if the digits of x read the same in both directions.
bool is_palindrome(int x) {
    int reversed = 0;
    int rest = x;
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10;
        rest /= 10;
    }
    return reversed == x;
}

int midterm_quiz_q1(int n) {
    int count = 0;
    for (int k = 1; k <= n; k++) {
        if (is_palindrome(k)) {
            count++;
        }
    }
    return count;
}
