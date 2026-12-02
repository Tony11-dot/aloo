#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q3(int arr[], int n, int k);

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

    int n, k;
    int* arr = read_arr(&n);
    if (!arr) return 1;
    if (scanf("%d", &k) != 1) {
        free(arr);
        return 1;
    }
    printf("%d", midterm_quiz_q3(arr, n, k));
    free(arr);
    return 0;
}

int midterm_quiz_q3(int arr[], int n, int k) {
    // Two pointers: left only moves right and right only moves left, so the
    // total work is O(n). Pairs are formed between whole blocks of equal values.
    int left = 0, right = n - 1;
    int pairs = 0;
    while (left < right) {
        int sum = arr[left] + arr[right];
        if (sum < k) {
            left++;    // arr[left] is too small even with the largest partner
        } else if (sum > k) {
            right--;   // arr[right] is too large even with the smallest partner
        } else if (arr[left] == arr[right]) {
            // All of arr[left..right] equal k/2: any two of them form a pair.
            int m = right - left + 1;
            pairs += m * (m - 1) / 2;
            break;
        } else {
            // arr[left] < arr[right]: measure the block of equal values on each
            // side (the loops stop before crossing, since the values differ).
            int leftBlock = 1;
            while (arr[left + leftBlock] == arr[left]) {
                leftBlock++;
            }
            int rightBlock = 1;
            while (arr[right - rightBlock] == arr[right]) {
                rightBlock++;
            }
            pairs += leftBlock * rightBlock;   // every element of one block pairs with every element of the other
            left += leftBlock;
            right -= rightBlock;
        }
    }
    return pairs;
}
