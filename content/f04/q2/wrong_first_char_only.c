#include <stdio.h>
#include <stdlib.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 30

int my_strlen(char* str);
char* my_strcpy(char* dest, char* src);
void exam_q2(char **a, int n, int k, char *output);

//Do not change these functions
int my_strlen(char* str) {
    int len = 0;
    while (str[len] != '\0') len++;
    return len;
}

char* my_strcpy(char* dest, char* src) {
    int i = 0;
    while (src[i] != '\0') {
        dest[i] = src[i];
        i++;
    }
    dest[i] = '\0';
    return dest;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;

    char** array = (char**)malloc(n * sizeof(char*));
    if (!array) return 1;
    int total_len = 0;
    for (int i = 0; i < n; i++) {
        char temp[MAX_LEN + 1];
        if (scanf("%s", temp) != 1) return 1;
        int temp_len = my_strlen(temp);
        total_len += temp_len;
        array[i] = (char*)malloc(temp_len + 1);
        if (!array[i]) return 1;
        my_strcpy(array[i], temp);
    }

    int k;
    if (scanf("%d", &k) != 1) return 1;

    char* output = (char*)malloc(total_len + 1);
    if (!output) return 1;
    exam_q2(array, n, k, output);
    printf("%s", output);

    for (int i = 0; i < n; i++) {
        free(array[i]);
    }
    free(array);
    free(output);
    return 0;
}

// Compare the first k characters of x and y (negative, 0 or positive, like strncmp).
int compare_prefix(char* x, char* y, int k) {
    for (int i = 0; i < k; i++) {
        if (x[i] != y[i]) {
            return x[i] - y[i];
        }
    }
    return 0;
}

// Binary search in a[1..n-1] (sorted by their first k characters) for the string that starts with key.
int find_start(char** a, int n, char* key, int k) {
    int low = 1, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int cmp = compare_prefix(key, a[mid], 1);
        if (cmp == 0) {
            return mid;
        } else if (cmp < 0) {
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    return -1;
}

void exam_q2(char **a, int n, int k, char *output) {
    my_strcpy(output, a[0]);
    int length = my_strlen(a[0]);
    char* last = a[0];
    for (int step = 1; step < n; step++) {
        // the next string starts with the last k characters of the previous one
        char* key = last + my_strlen(last) - k;
        int pos = find_start(a, n, key, k);
        if (pos == -1) {
            return;
        }
        // write it without its first k characters, which are already in the output
        my_strcpy(output + length, a[pos] + k);
        length += my_strlen(a[pos]) - k;
        last = a[pos];
    }
}
