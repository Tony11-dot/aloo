#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(char* s);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char* s = (char*) malloc(n + 1);
    if (!s) return 1;
    if (scanf("%s", s) != 1) return 1;

    printf("%d", exam_q4(s));
    free(s);
    return 0;
}

#define MAX_PRIME 1000
#define DIGITS 10

bool is_prime(int num) {
    if (num < 2) return false;
    for (int d = 2; d * d <= num; d++) {
        if (num % d == 0) return false;
    }
    return true;
}

// Count the ways to split the string 's' into primes (backtracking over the length of the first prime).
int count_splits(char* s) {
    if (*s == '\0') {
        return 1;   // everything was split into legal primes
    }
    int count = 0;
    bool seen[DIGITS] = {false};
    int num = 0;
    for (int len = 1; s[len - 1] != '\0'; len++) {
        int digit = s[len - 1] - '0';
        num = num * 10 + digit;
        if (seen[digit] || num > MAX_PRIME) {
            break;   // longer prefixes can not be legal either
        }
        seen[digit] = true;
        if (is_prime(num)) {
            count += count_splits(s + len);
        }
    }
    return count;
}

int exam_q4(char* s) {
    return count_splits(s);
}
