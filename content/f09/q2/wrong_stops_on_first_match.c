#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 30
#define CAPACITY 8192

void exam_q2(char** arr, char* src, char* dst);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    // The array has CAPACITY slots: n non-empty strings, then only empty strings.
    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = (char**) malloc(CAPACITY * sizeof(char*));
    char* blank = (char*) malloc(1);
    if (!arr || !blank) return 1;
    blank[0] = '\0';
    for (int i = 0; i < CAPACITY; i++) {
        arr[i] = blank;
    }
    for (int i = 0; i < n; i++) {
        arr[i] = (char*) malloc(MAX_LEN + 1);
        if (!arr[i] || scanf("%s", arr[i]) != 1) return 1;
    }
    char src[MAX_LEN + 1], dst[MAX_LEN + 1];
    if (scanf("%s %s", src, dst) != 2) return 1;

    exam_q2(arr, src, dst);

    printf("%d", n);
    for (int i = 0; i < n; i++) {
        printf(" %s", arr[i]);
        free(arr[i]);
    }
    free(blank);
    free(arr);
    return 0;
}

// Compare two strings (negative, 0 or positive, like strcmp).
int compare(char* a, char* b) {
    while (*a && *a == *b) {
        a++;
        b++;
    }
    return *a - *b;
}

// Overwrite the string 'to' (it has room for MAX_LEN characters) with 'from'.
void overwrite(char* to, char* from) {
    int i = 0;
    while (from[i] != '\0') {
        to[i] = from[i];
        i++;
    }
    to[i] = '\0';
}

// Empty strings come after every non-empty one, so they count as "larger" than src.
bool is_before(char* s, char* src) {
    return s[0] != '\0' && compare(s, src) < 0;
}

void exam_q2(char** arr, char* src, char* dst) {
    // Doubling: find an index whose string is empty. The non-empty part lies in [0, high).
    int high = 1;
    while (arr[high][0] != '\0') {
        high *= 2;
    }
    // Binary search for the first index whose string is not before src.
    int low = 0;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (compare(arr[mid], src) == 0) {
            low = mid;
            break;
        }
        if (is_before(arr[mid], src)) {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    // Overwrite the whole run of strings equal to src.
    while (arr[low][0] != '\0' && compare(arr[low], src) == 0) {
        overwrite(arr[low], dst);
        low++;
    }
}
