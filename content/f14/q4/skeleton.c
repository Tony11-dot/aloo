#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

bool exam_q4(char* word1, char* word2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n1, n2;
    if (scanf("%d %d", &n1, &n2) != 2) return 1;
    char* word1 = (char*) malloc(n1 + 1);
    char* word2 = (char*) malloc(n2 + 1);
    if (!word1 || !word2) return 1;
    if (scanf("%s", word1) != 1) return 1;
    if (scanf("%s", word2) != 1) return 1;

    bool result = exam_q4(word1, word2);
    printf("%s %d %d", result ? "true" : "false", n1, n2);
    free(word1);
    free(word2);
    return 0;
}

bool exam_q4(char* word1, char* word2) {
    // Write your code here (you can change the next line):
    return true;
}
