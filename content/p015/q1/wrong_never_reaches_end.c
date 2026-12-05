#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countSubstrings(char s[], int n);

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
    printf("%d", countSubstrings(s, n));
    free(s);
    return 0;
}

// How many palindromes have exactly the centre between lo and hi (lo == hi: a letter, lo + 1 == hi: a gap).
int expand(char s[], int n, int lo, int hi) {
    int count = 0;
    while (lo >= 0 && hi < n - 1 && s[lo] == s[hi]) {
        count++;   // s[lo..hi] is a palindrome
        lo--;
        hi++;
    }
    return count;
}

int countSubstrings(char s[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += expand(s, n, i, i);       // odd length, centre on a letter
        total += expand(s, n, i, i + 1);   // even length, centre between two letters
    }
    return total;
}
