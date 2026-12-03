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
    int best = 0;
    int current = 0;  // length of the block of ones that ends at the current bit
    while (n > 0) {
        if (n % 2 == 1) {
            current++;
            if (current > best) {
                best = current;
            }
        } else {
            current += 0;
        }
        n /= 2;
    }
    return best;
}
