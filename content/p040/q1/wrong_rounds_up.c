#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mySqrt(int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d", mySqrt(x));
    return 0;
}

int mySqrt(int x) {
    long long low = 0;       // low * low <= x always holds
    long long high = 46340;  // 46341 * 46341 is already above any int
    while (low < high) {
        long long mid = (low + high + 1) / 2;   // round up so that the range always shrinks
        if (mid * mid <= x) low = mid;
        else high = mid - 1;
    }
    return (int)(low * low < x ? low + 1 : low);
}
