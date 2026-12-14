#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define LETTERS 26

void how_many(char char_arr[], int n, int count_arr[]);

// Do not change read_arr!!!
char* read_arr(int* n) {
    if (scanf("%d", n) != 1) return NULL;
    char* arr = malloc((*n) * sizeof(char));
    if (!arr) return NULL;
    for (int i = 0; i < *n; i++) {
        if (scanf(" %c", arr+i) != 1) {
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
    char* char_arr = read_arr(&n);
    if (!char_arr) return 1;
    int count_arr[LETTERS] = {0};
    how_many(char_arr, n, count_arr);
    printf("Letter | How many\n");
    for (int c = 0; c < LETTERS; c++)
        if (count_arr[c] > 0) printf("%c | %d\n", 'a' + c, count_arr[c]);
    free(char_arr);
    return 0;
}

void how_many(char char_arr[], int n, int count_arr[]) {
    for (int i = 0; i < n; i++) {
        if (char_arr[i] >= 'a' && char_arr[i] <= 'z') count_arr[char_arr[i] - 'a']++;
        if (char_arr[i] >= 'A' && char_arr[i] <= 'Z') count_arr[char_arr[i] - 'A']++;
    }
}
