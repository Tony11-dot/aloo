#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int n, int bad);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n, bad;
    if (scanf("%d %d", &n, &bad) != 2) return 1;
    printf("%d", exam_q4(n, bad));
    return 0;
}

// The number of ways to finish the climb when standing on step pos.
int ways_from(int pos, int n, int bad) {
    if (pos > 0 && pos == bad) {
        return 0; // the broken step cannot be used
    }
    if (pos == n) {
        return 1;
    }
    if (pos > n) {
        return 0; // jumped over the top
    }
    return ways_from(pos + 1, n, bad) + ways_from(pos + 2, n, bad) + ways_from(pos + 3, n, bad);
}

int exam_q4(int n, int bad) {
    return ways_from(0, n, bad);
}
