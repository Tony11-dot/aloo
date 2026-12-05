#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int nthUgly(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d", nthUgly(n));
    return 0;
}

#define MAX_N 1500

int nthUgly(int n) {
    int ugly[MAX_N];   // the ugly numbers found so far, in increasing order
    ugly[0] = 1;
    int i2 = 0, i3 = 0, i5 = 0;   // the next ugly number to multiply by 2, by 3, by 5
    for (int k = 1; k < n; k++) {
        int by2 = ugly[i2] * 2;
        int by3 = ugly[i3] * 3;
        int by5 = ugly[i5] * 5;
        int next = by2;
        if (by3 < next) next = by3;
        if (by5 < next) next = by5;
        ugly[k] = next;
        if (next == by2) i2++;   // use separate ifs: 6 = 2*3 must advance both pointers
        else if (next == by3) i3++;
        else if (next == by5) i5++;
    }
    return ugly[n - 1];
}
