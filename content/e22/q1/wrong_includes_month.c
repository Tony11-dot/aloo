#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int midterm_quiz_q1(int day1, int month1, int day2, int month2);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int day1, month1, day2, month2;
    if (scanf("%d %d %d %d", &day1, &month1, &day2, &month2) != 4) {
        return 1;
    }
    printf("%d", midterm_quiz_q1(day1, month1, day2, month2));
    return 0;
}

// Number of days in the given month of a year that is not a leap year.
int days_in_month(int month) {
    switch (month) {
        case 2:
            return 28;
        case 4:
        case 6:
        case 9:
        case 11:
            return 30;
        default:
            return 31;
    }
}

// The position of the date in the year: 1 for January 1st, 365 for December 31st.
int day_of_year(int day, int month) {
    int total = day;
    for (int m = 1; m <= month; m++) {
        total += days_in_month(m);
    }
    return total;
}

int midterm_quiz_q1(int day1, int month1, int day2, int month2) {
    return day_of_year(day2, month2) - day_of_year(day1, month1);
}
