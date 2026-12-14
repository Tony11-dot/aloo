#include <stdio.h>
#include <stdbool.h>

#define WIN_POINTS 3
#define DRAW_POINTS 1

int main() {
    int expected = 0;
    bool first = true;           // the match number that should come next
    int points = 0, scored = 0, conceded = 0, played = 0;
    int match = 0;
    // every number is GGHHAA: the match, Manchester United's goals, the opponent's goals
    while (scanf("%d", &match) == 1) {
        int number = match / 10000, mu = match / 100 % 100, opponent = match % 100;
        if (first) { expected = number; first = false; }
        for (; expected < number; expected++) {     // the matches skipped since the last one
            printf("Error Match %d is Missing\n", expected);
        }
        expected = number + 1;
        played++;
        scored += mu;
        conceded += opponent;
        if (mu > opponent) {
            points += WIN_POINTS;
        } else if (mu == opponent) {
            points += DRAW_POINTS;
        }
    }
    printf("Points Gained: %d\n", points);
    printf("Average Goals Scored: %.2f\n", (double)scored / played);
    printf("Average Goals Conceded: %.2f\n", (double)conceded / played);
    printf("Total Matches Calculated: %d\n", played);
    return 0;
}
