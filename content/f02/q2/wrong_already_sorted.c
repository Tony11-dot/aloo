#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q2(char** s, int n);

//Do not change these functions
void free_string_arr(char** arr, int n) {
    for(int i = 0; i < n; ++i) {
        free(arr[i]);
    }
    free(arr);
}

bool read_string(char** s) {
    int len;
    if (scanf("%d", &len) != 1) {
        return false;
    }
    *s = malloc((len + 1) * sizeof(char));
    if (!*s) {
        return false;
    }
    if (scanf("%s", *s) != 1) {
        free(*s);
        return false;
    }
    return true;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main(void) {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = malloc(sizeof(char*) * n);
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (!read_string(arr + i)) {
            free_string_arr(arr, i);
            return 1;
        }
    }
    printf("%d\n", exam_q2(arr, n));
    // print the array too, so that a function that changes it is caught
    for (int i = 0; i < n; i++) {
        printf("%s ", arr[i]);
    }
    free_string_arr(arr, n);
    return 0;
}

// The array is already sorted by length, so it is made of groups of equal-length strings.
// Strings inside a group may be reordered freely, so the array can become dictionary-sorted
// exactly when every string of a group is >= every string of the groups before it.
// It is enough to remember the biggest string of the previous groups and compare it with the smallest of the next group.
int exam_q2(char** s, int n) {
    char* biggest_before = NULL; // the biggest string among all shorter strings
    int i = 0;
    while (i < n) {
        int len = strlen(s[i]);
        char* smallest = s[i];
        char* biggest = s[i];
        // scan the group of strings of length len
        while (i < n && (int)strlen(s[i]) == len) {
            if (strcmp(s[i], smallest) < 0) smallest = s[i];
            if (strcmp(s[i], biggest) > 0) biggest = s[i];
            i++;
        }
        if (biggest_before != NULL && strcmp(biggest_before, smallest) > 0) {
            return 0;
        }
        biggest_before = biggest;
    }
    for (int k = 1; k < n; k++) {
        if (strcmp(s[k - 1], s[k]) > 0) return 0;
    }
    return 1;
}
