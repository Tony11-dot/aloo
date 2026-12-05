#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 20

int exam_q2(char* arr[], int n, char* str);

// The sum of the ASCII values of a string (used only by the checker in main).
int checker_sum(char* s) {
    int sum = 0;
    for (int i = 0; s[i] != '\0'; i++) sum += s[i];
    return sum;
}

int checker_distance(char* a, char* b) {
    int d = checker_sum(a) - checker_sum(b);
    return d < 0 ? -d : d;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = (char**) malloc(n * sizeof(char*));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        arr[i] = (char*) malloc(MAX_LEN + 1);
        if (!arr[i] || scanf("%20s", arr[i]) != 1) return 1;
    }
    char str[MAX_LEN + 1];
    if (scanf("%20s", str) != 1) return 1;

    int index = exam_q2(arr, n, str);

    // Several strings can be the closest (equal distance), so the program checks your answer.
    // It prints "OK" and the number of closest strings when your index is one of them, and "WRONG" otherwise.
    int best = checker_distance(arr[0], str);
    for (int i = 1; i < n; i++) {
        int d = checker_distance(arr[i], str);
        if (d < best) best = d;
    }
    int closest = 0;
    for (int i = 0; i < n; i++) {
        if (checker_distance(arr[i], str) == best) closest++;
    }
    if (index >= 0 && index < n && checker_distance(arr[index], str) == best) {
        printf("OK %d", closest);
    } else {
        printf("WRONG");
    }
    for (int i = 0; i < n; i++) free(arr[i]);
    free(arr);
    return 0;
}

int exam_q2(char* arr[], int n, char* str) {
    // Write your code here (you can change the next line):
    return 0;
}
