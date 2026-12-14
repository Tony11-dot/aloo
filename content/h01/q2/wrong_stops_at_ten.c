#include <stdio.h>
#include <stdbool.h>

#define DIGITS 10

int main() {
    printf("Please enter transcript:\n");
    int count = 0;              // the characters read so far (not the commas between them)
    bool real = true;
    char c = 0;
    // the transcript is character,character,...,character: after each character, a comma or the end
    while (count < DIGITS && scanf("%c", &c) == 1 && c != '\n') {
        count++;
        if (count == 1 && c != '0') {
            real = false;
        } else if (count == 2 && c != '5') {
            real = false;
        } else if (count > 2 && (c < '0' || c > '9')) {
            real = false;
        }
        if (scanf("%c", &c) != 1 || c != ',') {
            break;
        }
    }
    if (real && count == DIGITS) {
        printf("The phone number supplied is a real number.\n");
    } else {
        printf("The phone number supplied is not a real number.\n");
    }
    return 0;
}
