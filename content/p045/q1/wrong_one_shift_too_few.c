#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int rangeBitwiseAnd(int left, int right);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int left;
    if (scanf("%d", &left) != 1) return 1;
    int right;
    if (scanf("%d", &right) != 1) return 1;
    printf("%d", rangeBitwiseAnd(left, right));
    return 0;
}

int rangeBitwiseAnd(int left, int right) {
    int shift = 0;
    while (left != right && shift < 1) {   // drop the low bits until only the common prefix is left
        left >>= 1;
        right >>= 1;
        shift++;
    }
    return left << shift;     // put the prefix back, with zeros after it
}
