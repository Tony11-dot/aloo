#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define DIGITS 10

int exam_q3(int num, int pattern);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int num, pattern;
    if (scanf("%d %d", &num, &pattern) != 2) return 1;

    printf("%d", exam_q3(num, pattern));
    return 0;
}

// Do the two histograms hold the same number of every digit?
int same_histogram(int hist1[DIGITS], int hist2[DIGITS]) {
    for (int d = 0; d < DIGITS; d++) {
        if (hist1[d] != hist2[d]) {
            return 0;
        }
    }
    return 1;
}

int same_sum(int a[DIGITS], int b[DIGITS]) {
    int sa = 0, sb = 0;
    for (int d = 0; d < DIGITS; d++) {
        sa += a[d] * d;
        sb += b[d] * d;
    }
    return sa == sb;
}

// Slide a window of the pattern's length over the digits of num and compare digit histograms.
int exam_q3(int num, int pattern) {
    int wanted[DIGITS] = {0};
    int length = 0;
    for (int p = pattern; p > 0; p /= 10) {
        wanted[p % 10]++;
        length++;
    }

    int window[DIGITS] = {0};
    int entering = num; // its last digit is the next digit to enter the window
    int leaving = num;  // its last digit is the next digit to leave the window
    int inside = 0;     // digits in the window now
    int count = 0;
    while (entering > 0) {
        window[entering % 10]++;
        entering /= 10;
        inside++;
        if (inside > length) {
            window[leaving % 10]--;
            leaving /= 10;
            inside--;
        }
        if (inside == length && same_sum(window, wanted)) {
            count++;
        }
    }
    return count;
}
