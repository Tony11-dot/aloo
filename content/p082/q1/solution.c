#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void list_down(int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    list_down(n);
    return 0;
}

void list_down(int n) {
    if (n < 1) return;
    printf("%d ", n);             // print first, then the smaller ones
    list_down(n - 1);
}
