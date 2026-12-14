#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 100

int my_strcmp(char* str1, char* str2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int q;
    if (scanf("%d", &q) != 1) return 1;
    for (int i = 0; i < q; i++) {
        char a[MAX_LEN + 1], b[MAX_LEN + 1];
        if (scanf("%100s %100s", a, b) != 2) return 1;
        int r = my_strcmp(a, b);
        printf("%d\n", (r > 0) - (r < 0));
    }
    return 0;
}

int my_strcmp(char* str1, char* str2) {
    int a = 0, b = 0;
    while (str1[a] != '\0') a++;
    while (str2[b] != '\0') b++;
    if (a != b) return a - b;
    int i = 0;
    while (str1[i] != '\0' && str1[i] == str2[i]) i++;
    return str1[i] - str2[i];
}
