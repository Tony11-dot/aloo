#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countDigitOne(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d", countDigitOne(n));
    return 0;
}

int countDigitOne(int n) {
    long long total = 0;
    for (long long place = 1; place <= n; place *= 10) {   // units, tens, hundreds, ...
        long long high = n / (place * 10);   // the digits above this place
        long long digit = (n / place) % 10;  // the digit in this place
        long long low = n % place;           // the digits below this place
        total += high * place;               // every full cycle of this place has `place` numbers with a 1 in it
        if (digit >= 1) total += place;       // the current cycle is complete
        else if (digit == 1) total += low + 1;   // the current cycle is cut after `low`
    }
    return (int)total;
}
