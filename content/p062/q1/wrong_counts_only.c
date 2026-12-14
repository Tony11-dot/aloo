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
int a = 0, b = 0, c = 0;
for (int i = 0; i < n; i++) {
    if (s[i] == '(') a++;
    if (s[i] == ')') a--;
    if (s[i] == '[') b++;
    if (s[i] == ']') b--;
    if (s[i] == '{') c++;
    if (s[i] == '}') c--;
    if (a < 0 || b < 0 || c < 0) return i;
}
return a == 0 && b == 0 && c == 0 ? -1 : n;
}
