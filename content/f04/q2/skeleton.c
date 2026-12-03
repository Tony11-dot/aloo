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

void exam_q2(char **a, int n, int k, char *output) {
    // Write your code here (you can change the next line):
    output[0] = '\0';
}
