#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int minRooms(int start[], int end[], int n);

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
    int* start = read_arr(&n);
    if (!start) return 1;
    int m;
    int* end = read_arr(&m);
    if (!end) return 1;
    printf("%d", minRooms(start, end, n));
    free(start);
    free(end);
    return 0;
}

#define MINUTES 1440

int minRooms(int start[], int end[], int n) {
    int change[MINUTES + 1] = {0};   // change[t]: how the number of busy rooms changes at minute t
    for (int i = 0; i < n; i++) {
        change[start[i]]++;   // a room becomes busy
        change[end[i] + 1]--;     // and is free again from the end minute
    }
    int busy = 0;
    int most = 0;
    for (int t = 0; t <= MINUTES; t++) {
        busy += change[t];
        if (busy > most) most = busy;
    }
    return most;
}
