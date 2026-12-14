#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

void swap(double* x, double* y);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    double a, b;
    if (scanf("%lf %lf", &a, &b) != 2) return 1;
    swap(&a, &b);
    printf("%.2f %.2f", a, b);
    return 0;
}

void swap(double* x, double* y) {
    double t = *x;      // keep x's value before it is overwritten
    *x = *y;
    *y = t;
}
