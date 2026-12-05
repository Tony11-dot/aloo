#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 5000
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

    // Several answers are correct, so the program checks yours. When the function returns false it prints 0.
    // When it returns true it prints "1 valid" if str holds the same letters as before and no two equal
    // letters touch, and "1 invalid" otherwise.
    int most = 0;
    for (int i = 0; i < len; i++) {
        int times = 0;
        for (int j = 0; j < len; j++) {
            if (original[j] == original[i]) times++;
        }
        if (times > most) most = times;
    }
    if (!result) {
        printf("0 %d", most);
    } else {
        int seen[LETTERS] = {0};
        bool valid = true;
        for (int i = 0; i < len; i++) {
            if (str[i] < 'a' || str[i] > 'z') { valid = false; break; }
            seen[str[i] - 'a']++;
            seen[original[i] - 'a']--;
            if (i > 0 && str[i] == str[i - 1]) valid = false;
        }
        for (int c = 0; c < LETTERS; c++) {
            if (seen[c] != 0) valid = false;
        }
        printf("%s %d", valid ? "1 valid" : "1 invalid", most);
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
    int most = 0;
    for (int c = 1; c < LETTERS; c++) {
        if (count[c] > count[most]) most = c;
    }
    // A neat string exists iff the most frequent letter fits on every second cell.
    if (count[most] > (len + 1) / 2) {
        return false;
    }

    // Put the most frequent letter on cells 0, 2, 4, ...; then fill the rest of the even cells and
    // afterwards the odd cells with the other letters.
    int pos = 0;
    for (int c = most, done = 0; done < LETTERS; done++, c = (c + 1) % LETTERS) {
        while (count[c]-- > 0) {
            if (pos >= len) pos = 1;
            str[pos] = (char) ('a' + c);
            pos += 2;
        }
    }
    return true;
}
