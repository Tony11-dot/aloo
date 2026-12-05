#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int reverse(int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d", reverse(x));
    return 0;
}

int reverse(int x) {
    long long v = x;                 // wide enough even for -2147483648
    bool negative = v < 0;
    if (negative) v = -v;
    long long rev = 0;
    while (v > 0) {
        rev = rev * 10 + v % 10;     // move the last digit of v to the end of rev
        v /= 10;
    }
    if (negative) rev = -rev;
    if (rev > 2147483647LL || rev < -2147483648LL) return 0;   // does not fit in an int
    return (int)rev;
}
