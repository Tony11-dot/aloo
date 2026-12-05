#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(char* s);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len;
    if (scanf("%d", &len) != 1) return 1;
    char* s = (char*) malloc(len + 1);
    if (!s || scanf("%s", s) != 1) return 1;

    printf("%d", exam_q3(s));
    free(s);
    return 0;
}

// Does a substring with these numbers of capital letters, lowercase letters and digits
// match exactly one of the two rules of an unbeatable password?
bool is_unbeatable(int capitals, int lowercase, int digits) {
    // rule 1: exactly one capital letter, four lowercase letters and one digit
    bool rule1 = capitals == 1 && lowercase == 4 && digits == 1;
    // rule 2: at most three capital letters, exactly three digits, any number of lowercase letters
    bool rule2 = capitals <= 3 && digits >= 3;
    return rule1 != rule2;
}

// Time Θ(n^2): every substring is checked in Θ(1) by extending the previous one.
int exam_q3(char* s) {
    int count = 0;
    for (int start = 0; s[start] != '\0'; start++) {
        int capitals = 0, lowercase = 0, digits = 0;
        for (int end = start; s[end] != '\0'; end++) {
            if (s[end] >= 'A' && s[end] <= 'Z') capitals++;
            else if (s[end] >= 'a' && s[end] <= 'z') lowercase++;
            else digits++;
            if (is_unbeatable(capitals, lowercase, digits)) count++;
        }
    }
    return count;
}
