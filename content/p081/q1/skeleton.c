#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int my_pow(int base, int exp);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int base, exp;
    if (scanf("%d %d", &base, &exp) != 2) return 1;
    printf("%d", my_pow(base, exp));
    return 0;
}

int my_pow(int base, int exp) {
// Write your code here (you can change the next line):
return 0;
}
