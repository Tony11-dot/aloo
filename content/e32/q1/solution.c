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

// Returns true if the digit 7 appears in x.
bool has_seven(int x) {
    while (x > 0) {
        if (x % 10 == 7) {
            return true;
        }
        x /= 10;
    }
    return false;
}

int midterm_quiz_q1(int n) {
    int count = 0;
    for (int k = 1; k <= n; k++) {
        if (has_seven(k)) {
            count++;
        }
    }
    return count;
}
