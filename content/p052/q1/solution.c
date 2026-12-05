#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int numDecodings(char s[], int n);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    char* s = read_arr(&n);
    if (!s) return 1;
    printf("%d", numDecodings(s, n));
    free(s);
    return 0;
}

int numDecodings(char s[], int n) {
    int waysBefore = 1;                    // ways to read the prefix of length i - 1 (starts as the empty prefix)
    int ways = s[0] != '0' ? 1 : 0;        // ways to read the prefix of length i (starts as the first digit)
    for (int i = 1; i < n; i++) {
        int now = 0;
        if (s[i] != '0') now += ways;      // s[i] alone is a group 1..9
        int pair = (s[i - 1] - '0') * 10 + (s[i] - '0');
        if (s[i - 1] != '0' && pair <= 26) now += waysBefore;   // s[i-1] s[i] is a group 10..26
        waysBefore = ways;
        ways = now;
    }
    return ways;
}
