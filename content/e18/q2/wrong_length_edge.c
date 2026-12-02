#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q2(char arr[], int n);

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
    char* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", midterm_quiz_q2(arr, n));
    free(arr);
    return 0;
}

#define MIN_LENGTH 6
#define MAX_LENGTH 20
#define MAX_REPEAT 2   // a character may appear at most twice in a row

bool isBetween(char c, char low, char high) {
    return c >= low && c <= high;
}

int midterm_quiz_q2(char arr[], int n) {
    bool hasUpper = false, hasLower = false, hasDigit = false;
    bool longRun = false;   // some character appears 3 or more times in a row
    int run = 0;            // length of the run of equal characters ending at index i
    for (int i = 0; i < n; i++) {
        if (isBetween(arr[i], 'A', 'Z')) {
            hasUpper = true;
        } else if (isBetween(arr[i], 'a', 'z')) {
            hasLower = true;
        } else if (isBetween(arr[i], '0', '9')) {
            hasDigit = true;
        }
        if (i > 0 && arr[i] == arr[i - 1]) {
            run++;
        } else {
            run = 1;
        }
        if (run > MAX_REPEAT) {
            longRun = true;
        }
    }
    // Every rule that does not hold adds one violation.
    int violations = 0;
    if (n < MIN_LENGTH || n >= MAX_LENGTH) {
        violations++;
    }
    if (!hasUpper) {
        violations++;
    }
    if (!hasLower) {
        violations++;
    }
    if (!hasDigit) {
        violations++;
    }
    if (longRun) {
        violations++;
    }
    return violations;
}
