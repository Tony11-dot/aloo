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
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }
    if (scanf("%d", &x) != 1) return 1;

    int index = exam_q2(arr, n, x);

    // Several indices can be correct, so the program checks your answer. It prints "found K" (K is the number
    // of cells that hold x) when the index you returned holds x, "none" when you returned -1 and x is not in
    // the array, and "wrong" otherwise.
    int copies = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) copies++;
    }
    if (index == -1 && copies == 0) {
        printf("none");
    } else if (index >= 0 && index < n && arr[index] == x) {
        printf("found %d", copies);
    } else {
        printf("wrong");
    }
    free(arr);
    return 0;
}

// Binary search for x in the strictly monotone range arr[first .. first + len - 1].
int search_monotone(int arr[], int first, int len, int x) {
    int low = first, high = first + len - 1;
    bool ascending = arr[first] < arr[high];          // (a range of length 1 is both)
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == x) return mid;
        if ((arr[mid] < x) == ascending) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int exam_q2(int arr[], int n, int x) {
    // arr[0 .. len - 1] is telescopic: its right half arr[len / 2 .. len - 1] is monotone,
    // and its left half arr[0 .. len / 2 - 1] is telescopic again.
    for (int len = n; len > 1; len /= 2) {
        int found = search_monotone(arr, len / 2, len / 2, x);      // log n steps
        if (found != -1) return found;
    }
    return arr[0] == x ? 0 : -1;                      // the telescope shrank to one cell
}
