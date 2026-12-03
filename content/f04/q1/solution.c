#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

char exam_q1(int part);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int part;
    if (scanf("%d", &part) != 1) return 1;
    printf("%c", exam_q1(part));
    return 0;
}

// Replace each '?' with the letter (a-z) of your answer from the table.
char exam_q1(int part) {
    switch (part) {
        case 1: return 'j'; // j: i runs up to sqrt(n); for each i the two inner loops cost about i^2, and the sum of i^2 up to sqrt(n) is n^1.5
        case 2: return 'a'; // a: a few int variables
        case 3: return 'k'; // k: m = n(n+1)/2 is about n^2/2; the three loops are n, m and m/3
        case 4: return 'p'; // p: the blocks of k ints are never freed: the sum of k for k = 0, 3, ..., m is about m^2/6, which is n^4
        case 5: return 'f'; // f: T(n) = 2T(n/4) + sqrt(n): every level of the recursion costs sqrt(n) and there are log n levels
        case 6: return 'c'; // c: the recursion is log_4(n) levels deep and nothing is allocated
    }
    return '?';
}
