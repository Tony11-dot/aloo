#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_WORDS 30
#define MAX_LEN 12

void exam_q3(char arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    // n is the length of the array: every word takes its letters and one '\0'.
    int n;
    if (scanf("%d", &n) != 1) return 1;
    char* arr = (char*) malloc(n + 1);
    if (!arr) return 1;
    int used = 0;
    while (used < n) {
        char word[MAX_LEN + 1];
        if (scanf("%s", word) != 1) return 1;
        for (int i = 0; word[i] != '\0'; i++) {
            arr[used++] = word[i];
        }
        arr[used++] = '\0';
    }

    exam_q3(arr, n);

    // print the words in the order they have in the array, separated by single spaces
    for (int i = 0; i < n; i++) {
        if (arr[i] == '\0') {
            if (i < n - 1) printf(" ");
        } else {
            printf("%c", arr[i]);
        }
    }
    free(arr);
    return 0;
}

// Reverse the cells arr[from..to] (both included).
void reverse(char arr[], int from, int to) {
    while (from < to) {
        char temp = arr[from];
        arr[from] = arr[to];
        arr[to] = temp;
        from++;
        to--;
    }
}

void exam_q3(char arr[], int n) {
    // Step 1: reverse the whole array. The words are now in the right order, but every word
    // is backwards, and its '\0' is in front of it:  "\0aedi\0ot\0..."
    reverse(arr, 0, n - 1);

    // Step 2: reverse every block "'\0' + letters" (the '\0' moves to the end of the word).
    int start = 0;
    while (start < n) {
        int end = start + 1;
        while (end < n && arr[end] != '\0') {
            end++;
        }
        reverse(arr, start, end - 1);
        start = end;
    }
}
