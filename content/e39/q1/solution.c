#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"

void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int mt_q1(char arr[], int n);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr + i) != 1) {
            free(arr);
            return NULL;
        }
    }
    return arr;
}

// Uncomment the first line in main if you don't know the answer.
// Otherwise, do not change main!!!
int main() {
    // printIDontKnow();
    int n;
    char* arr = read_arr(&n);
    if (!arr) return 1;
    printf("%d", mt_q1(arr, n));
    free(arr);
    return 0;
}

// Expands a palindrome outwards from [left, right] and returns its length.
int palindrome_length(char arr[], int n, int left, int right) {
    while (left >= 0 && right < n && arr[left] == arr[right]) {
        left--;
        right++;
    }
    return right - left - 1;  // the last successful window, before the final step
}

int mt_q1(char arr[], int n) {
    int best = 1;  // every single element is a palindromic segment
    for (int c = 0; c < n; c++) {
        int odd = palindrome_length(arr, n, c, c);       // centre is element c
        int even = palindrome_length(arr, n, c, c + 1);  // centre is between c and c+1
        if (odd > best) best = odd;
        if (even > best) best = even;
    }
    return best;
}
