#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int d, int m, int y);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int d, m, y;
    if (scanf("%d %d %d", &d, &m, &y) != 3) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(d, m, y));
    return 0;
}

#define MONTHS 12
#define FEBRUARY 2

bool is_leap_year(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int midterm_quiz_q1(int d, int m, int y) {
    int month_days[MONTHS] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    // All the full months before month m, then the d days of month m itself.
    int day = d;
    for (int i = 0; i < m - 1; i++) {
        day += month_days[i];
    }
    // February 29th shifts only the days that come after February.
    if (m >= FEBRUARY && is_leap_year(y)) {
        day++;
    }
    return day;
}
