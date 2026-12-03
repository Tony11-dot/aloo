#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q4(int n, int k);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 1;
    printf("%d", exam_q4(n, k));
    return 0;
}

// Count the ways to write the remaining len characters, with ones_left ones still to place,
// when the previous character was a one (prev_is_one) or not.
int build(int len, int ones_left, int prev_is_one) {
    if (ones_left < 0) {
        return 0;
    }
    if (len == 0) {
        return ones_left == 0 ? 1 : 0;
    }
    int total = build(len - 1, ones_left, prev_is_one); // write a '0'
    if (!prev_is_one) {
        total += build(len - 1, ones_left - 1, 1); // write a '1'
    }
    return total;
}

int exam_q4(int n, int k) {
    return build(n, k, 0);
}
