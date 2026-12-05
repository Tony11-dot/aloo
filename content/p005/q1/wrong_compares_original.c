#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int removeDuplicates(char s[], int n);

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
    printf("%d", removeDuplicates(s, n));
    free(s);
    return 0;
}

int removeDuplicates(char s[], int n) {
    int top = 0;   // s[0..top-1] is the stack of letters that are still alive
    for (int i = 0; i < n; i++) {
        if (i > 0 && s[i - 1] == s[i] && top > 0) top--;   // equal to the top: both disappear
        else s[top++] = s[i];
    }
    return top;
}
