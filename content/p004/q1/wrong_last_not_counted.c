#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int firstUniqChar(char s[], int n);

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
    printf("%d", firstUniqChar(s, n));
    free(s);
    return 0;
}

#define ALPHABET 26

int firstUniqChar(char s[], int n) {
    int count[ALPHABET] = {0};
    for (int i = 0; i < n - 1; i++) count[s[i] - 'a']++;   // how many times each letter appears
    for (int i = 0; i < n; i++) {
        if (count[s[i] - 'a'] == 1) return i;          // the first letter seen only once
    }
    return -1;
}
