#include <stdio.h>
#include <stdbool.h>

#define CARD_SIZE 10
#define MAX_NUMBER 75

// A card number or a draw must be 1..MAX_NUMBER (the 0 that ends the draws is checked before this).
bool in_range(int number) {
    return number >= 1 && number <= MAX_NUMBER;
}

int main() {
    bool on_card[MAX_NUMBER + 1] = {false};
    bool drawn[MAX_NUMBER + 1] = {false};
    int number = 0;
    for (int i = 0; i < CARD_SIZE; i++) {
        scanf("%d", &number);
        if (!in_range(number)) {
            printf("Error!\n");
            return 0;
        }
        on_card[number] = true;
    }
    int draws = 0, marked = 0, bingo_at = 0;
    while (scanf("%d", &number) == 1 && number != 0) {
        if (!in_range(number)) {
            printf("Error!\n");     // even after a bingo: only the error is printed
            return 0;
        }
        draws++;
        drawn[number] = true;
        if (on_card[number] && ++marked == CARD_SIZE) {
            bingo_at = draws;
            printf("Bingo after %d draws!\n", bingo_at);
            return 0;
        }
    }
    if (bingo_at > 0) {
        printf("Bingo after %d draws!\n", bingo_at);
        return 0;
    }
    printf("No bingo. Missing:");
    for (int k = 1; k <= MAX_NUMBER; k++) {     // rising order, no sorting needed
        if (on_card[k] && !drawn[k]) {
            printf(" %d", k);
        }
    }
    printf("\n");
    return 0;
}
