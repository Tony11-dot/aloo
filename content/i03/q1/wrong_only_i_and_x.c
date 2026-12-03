#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int interview_q1(char s[], int n);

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
    printf("%d", interview_q1(s, n));
    free(s);
    return 0;
}

// the value of one Roman letter
int letter_value(char c) {
    switch (c) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        default:  return 1000;   // 'M'
    }
}

int interview_q1(char s[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) {
        int value = letter_value(s[i]);
        // knows IV, IX, XL, XC but not CD and CM
        if (i + 1 < n && value < letter_value(s[i + 1]) && (s[i] == 'I' || s[i] == 'X')) {
            total -= value;
        } else {
            total += value;
        }
    }
    return total;
}
