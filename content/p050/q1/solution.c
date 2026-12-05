#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int calculate(char s[], int n);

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
    printf("%d", calculate(s, n));
    free(s);
    return 0;
}

int calculate(char s[], int n) {
    int total = 0;   // the sum of the finished terms
    int last = 0;    // the value of the term being built (it may still be multiplied or divided)
    int number = 0;  // the number being read
    char op = '+';   // the operator that comes before `number`
    for (int i = 0; i < n; i++) {
        if (s[i] >= '0' && s[i] <= '9') number = number * 10 + (s[i] - '0');
        if (s[i] < '0' || s[i] > '9' || i == n - 1) {   // an operator, or the end: `number` is complete
            if (op == '+') { total += last; last = number; }
            else if (op == '-') { total += last; last = -number; }
            else if (op == '*') last *= number;
            else last /= number;
            op = s[i];
            number = 0;
        }
    }
    return total + last;
}
