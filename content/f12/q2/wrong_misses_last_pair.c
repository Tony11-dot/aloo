#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(int arr[], int n, int x);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n, x;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc((n + 1) * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &x) != 1) return 1;

    int index = exam_q2(arr, n, x);

    // If x appears several times, any of its indices is a correct answer, so the program
    // checks yours. It prints "FOUND" and how many times x appears, "ABSENT", or "WRONG".
    int times = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) times++;
    }
    if (index == -1 && times == 0) {
        printf("ABSENT");
    } else if (index >= 0 && index < n && arr[index] == x) {
        printf("FOUND %d", times);
    } else {
        printf("WRONG");
    }
    free(arr);
    return 0;
}

int exam_q2(int arr[], int n, int x) {
    int pairs = n / 2;   // n is even: pairs of places (2i, 2i + 1)

    // The even places 0, 2, 4, ... are sorted from small to big.
    int low = 0;
    int high = pairs - 2;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[2 * mid] == x) return 2 * mid;
        if (arr[2 * mid] < x) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    // The odd places 1, 3, 5, ... are sorted from big to small.
    low = 0;
    high = pairs - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[2 * mid + 1] == x) return 2 * mid + 1;
        if (arr[2 * mid + 1] > x) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}
