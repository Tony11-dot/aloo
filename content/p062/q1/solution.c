#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int firstError(char s[], int n);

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
    printf("%d", firstError(s, n));
    free(s);
    return 0;
}

int firstError(char s[], int n) {
const char opens[] = "([{", closes[] = ")]}";   // a bracket and its partner share an index
char* open = malloc(n);       // the kinds still open (0, 1 or 2), the last one on top
if (!open) return -1;
int top = 0;
for (int i = 0; i < n; i++) {
    int kind = 0;
    while (kind < 2 && opens[kind] != s[i] && closes[kind] != s[i]) kind++;
    if (opens[kind] == s[i]) open[top++] = (char)kind;
    else if (top == 0 || open[top - 1] != kind) {
        free(open);
        return i;
    } else top--;
}
free(open);
return top == 0 ? -1 : n;
}
