#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

int exam_q3(int points[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* points = (int*) malloc((n + 1) * sizeof(int));
    if (!points) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &points[i]) != 1) return 1;
    }

    printf("%d", exam_q3(points, n));
    free(points);
    return 0;
}

#define MAX_POINTS 200

// Number of pairs of students whose credits add up to 'total'.
int count_matches(int hist[MAX_POINTS + 1], int total) {
    int matches = 0;
    for (int first = 0; first <= MAX_POINTS; first++) {
        int second = total - first;
        if (second < first || second > MAX_POINTS) continue;   // every unordered pair once
        if (first == second) {
            matches += hist[first] * (hist[first] - 1) / 2;   // two different students with equal credits
        } else {
            matches += hist[first] * hist[second];
        }
    }
    return matches;
}

int exam_q3(int points[], int n) {
    int hist[MAX_POINTS + 1];
    for (int v = 0; v <= MAX_POINTS; v++) {
        hist[v] = 0;
    }
    for (int i = 0; i < n; i++) {
        hist[points[i]]++;
    }

    int best_k = 0;
    int best_matches = -1;
    for (int k = 0; k <= 2 * MAX_POINTS; k++) {
        int matches = count_matches(hist, k);
        if (matches > best_matches) {   // strict: on a tie the smaller k stays
            best_matches = matches;
            best_k = k;
        }
    }
    return best_k;
}
