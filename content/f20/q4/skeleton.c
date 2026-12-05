#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define M 5
#define N 5
#define MAX_WORD 12

int exam_q4(char letters[M][N], char* word);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    char letters[M][N];
    char copy[M][N];
    for (int i = 0; i < M; i++) {
        char row[N + 1];
        if (scanf("%s", row) != 1) return 1;
        for (int j = 0; j < N; j++) {
            letters[i][j] = row[j];
            copy[i][j] = row[j];
        }
    }
    char word[MAX_WORD + 1] = "";
    if (scanf("%12s", word) != 1) word[0] = '\0';   // an empty word: the line is empty

    int result = exam_q4(letters, word);

    // the grid must be the same as it was
    bool same = true;
    for (int i = 0; i < M; i++) {
        for (int j = 0; j < N; j++) {
            if (letters[i][j] != copy[i][j]) same = false;
        }
    }
    printf("%d %s", result, same ? "ok" : "changed");
    return 0;
}

int exam_q4(char letters[M][N], char* word) {
    // Write your code here (you can change the next line):
    return 0;
}
