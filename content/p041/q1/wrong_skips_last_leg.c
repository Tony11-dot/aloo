#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int largestAltitude(int gain[], int n);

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
    int* gain = read_arr(&n);
    if (!gain) return 1;
    printf("%d", largestAltitude(gain, n));
    free(gain);
    return 0;
}

int largestAltitude(int gain[], int n) {
    int altitude = 0;   // the running sum of the gains
    int highest = 0;    // the start counts too
    for (int i = 0; i < n - 1; i++) {
        altitude += gain[i];
        if (altitude > highest) highest = altitude;
    }
    return highest;
}
