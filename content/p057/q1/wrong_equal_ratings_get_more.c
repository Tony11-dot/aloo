#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int candy(int ratings[], int n);

// Do not change read_arr!!!
int* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    int* arr = malloc((*n) * sizeof(int));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf("%d", arr+i) != 1) {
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
    int* ratings = read_arr(&n);
    if (!ratings) return 1;
    printf("%d", candy(ratings, n));
    free(ratings);
    return 0;
}

int candy(int ratings[], int n) {
    int* candies = malloc(n * sizeof(int));
    if (!candies) return -1;
    for (int i = 0; i < n; i++) candies[i] = 1;                    // everyone gets one candy
    for (int i = 1; i < n; i++) {                                  // left to right: look at the left neighbour
        if (ratings[i] >= ratings[i - 1]) candies[i] = candies[i - 1] + 1;
    }
    for (int i = n - 2; i >= 0; i--) {                             // right to left: look at the right neighbour
        if (ratings[i] > ratings[i + 1] && candies[i] <= candies[i + 1]) candies[i] = candies[i + 1] + 1;
    }
    int total = 0;
    for (int i = 0; i < n; i++) total += candies[i];
    free(candies);
    return total;
}
