#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_N 12
#define MAX_LEN 20

void exam_q4(char* arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > MAX_N) return 1;
    char* arr[MAX_N];
    for (int i = 0; i < n; i++) {
        int len;
        if (scanf("%d", &len) != 1 || len > MAX_LEN) return 1;
        arr[i] = (char*) malloc(len + 1);
        if (!arr[i] || scanf("%s", arr[i]) != 1) return 1;
    }

    exam_q4(arr, n);

    for (int i = 0; i < n; i++) {
        printf(i == 0 ? "%s" : " %s", arr[i]);
        free(arr[i]);
    }
    return 0;
}

// The length of a string (recursive).
int str_len(char* s) {
    if (*s == '\0') return 0;
    return 1 + str_len(s + 1);
}

bool is_vowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' ||
           c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U';
}

// The number of vowels in a string (recursive).
int count_vowels(char* s) {
    if (*s == '\0') return 0;
    return is_vowel(*s) + count_vowels(s + 1);
}

// true when a comes before b: fewer vowels, or the same number of vowels and shorter.
bool comes_before(char* a, char* b) {
    int vowels_a = count_vowels(a), vowels_b = count_vowels(b);
    if (vowels_a != vowels_b) return vowels_a < vowels_b;
    return str_len(a) > str_len(b);
}

// The index of the last string in the order among arr[from..n-1] (recursive).
int index_of_last(char* arr[], int from, int n) {
    if (from == n - 1) return from;
    int rest = index_of_last(arr, from + 1, n);
    return comes_before(arr[from], arr[rest]) ? rest : from;
}

void exam_q4(char* arr[], int n) {
    if (n <= 1) return;
    // Selection sort: put the last string of the order at the end, then sort the other n - 1.
    int last = index_of_last(arr, 0, n);
    char* temp = arr[last];
    arr[last] = arr[n - 1];
    arr[n - 1] = temp;
    exam_q4(arr, n - 1);
}
