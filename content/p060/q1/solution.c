#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int countExpressions(char digits[], int n, int target);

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
    char* digits = read_arr(&n);
    if (!digits) return 1;
    int target;
    if (scanf("%d", &target) != 1) return 1;
    printf("%d", countExpressions(digits, n, target));
    free(digits);
    return 0;
}

// counts the ways to finish the expression from digits[pos..], given the value so far
// and the value of the last term (the part that a following `*` multiplies)
int walk(char digits[], int n, int pos, long long value, long long last, int target) {
    if (pos == n) return value == target ? 1 : 0;
    int ways = 0;
    long long number = 0;
    for (int end = pos; end < n; end++) {            // the next number is digits[pos..end]
        if (end > pos && digits[pos] == '0') break;  // no leading zeros
        number = number * 10 + (digits[end] - '0');
        if (pos == 0) {                              // the first number has no operator before it
            ways += walk(digits, n, end + 1, number, number, target);
        } else {
            ways += walk(digits, n, end + 1, value + number, number, target);
            ways += walk(digits, n, end + 1, value - number, -number, target);
            // `*` multiplies only the last term: take it out of the value and put the product in
            ways += walk(digits, n, end + 1, value - last + last * number, last * number, target);
        }
    }
    return ways;
}

int countExpressions(char digits[], int n, int target) {
    return walk(digits, n, 0, 0, 0, target);
}
