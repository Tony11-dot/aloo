#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define LETTERS 26

bool exam_q3(char* str);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int len;
    if (scanf("%d", &len) != 1) return 1;
    char* str = (char*) malloc(len + 1);
    char* original = (char*) malloc(len + 1);
    if (!str || !original) return 1;
    str[0] = '\0';
    if (len > 0 && scanf("%s", str) != 1) return 1;
    for (int i = 0; i <= len; i++) original[i] = str[i];

    bool result = exam_q3(str);

    // Several answers are correct, so the program checks yours. It prints the number of letters that appear an
    // odd number of times in the original string, after "0" (you returned false) or after "1 valid" / "1 broken"
    // (you returned true: valid means str is now a palindrome made of the same letters as before).
    int seen[LETTERS] = {0};
    int odd = 0;
    for (int i = 0; i < len; i++) seen[original[i] - 'a']++;
    for (int c = 0; c < LETTERS; c++) odd += seen[c] % 2;
    if (!result) {
        printf("0 %d", odd);
    } else {
        bool valid = true;
        for (int i = 0; i < len; i++) {
            if (str[i] < 'a' || str[i] > 'z') { valid = false; break; }
            seen[str[i] - 'a']--;
            if (str[i] != str[len - 1 - i]) valid = false;
        }
        for (int c = 0; c < LETTERS; c++) {
            if (seen[c] != 0) valid = false;
        }
        printf("%s %d", valid ? "1 valid" : "1 broken", odd);
    }
    free(str);
    free(original);
    return 0;
}

bool exam_q3(char* str) {
    // Count the letters.
    int count[LETTERS] = {0};
    int len = 0;
    for (; str[len] != '\0'; len++) {
        count[str[len] - 'a']++;
    }

    // A palindrome has at most one letter with an odd count (it goes in the middle).
    int odd_letter = -1;
    for (int c = 0; c < LETTERS; c++) {
        if (count[c] % 2 == 1) {
            if (odd_letter != -1 && count[c] > 3) return false;
            odd_letter = c;
        }
    }

    // Write every letter's pairs from both ends towards the middle.
    int left = 0, right = len - 1;
    for (int c = 0; c < LETTERS; c++) {
        for (int pairs = count[c] / 2; pairs > 0; pairs--) {
            str[left++] = (char) ('a' + c);
            str[right--] = (char) ('a' + c);
        }
    }
    if (odd_letter != -1) {
        str[left] = (char) ('a' + odd_letter);      // left == right here
    }
    return true;
}
