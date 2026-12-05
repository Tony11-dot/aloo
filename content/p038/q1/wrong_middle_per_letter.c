#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int longestPalindrome(char s[], int n);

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
    printf("%d", longestPalindrome(s, n));
    free(s);
    return 0;
}

#define ALPHABET 26

int longestPalindrome(char s[], int n) {
    int count[ALPHABET] = {0};
    for (int i = 0; i < n; i++) count[s[i] - 'a']++;
    int length = 0;
    bool hasOdd = false;
    for (int c = 0; c < ALPHABET; c++) {
        length += count[c] / 2 * 2;      // the letters that can be paired
        if (count[c] % 2 == 1) length++;
        
    }
    return hasOdd ? length + 1 : length;   // one single letter may take the middle
}
