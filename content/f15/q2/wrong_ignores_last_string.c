#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_LEN 20

int exam_q2(char* arr[], int n, char* str);

// The sum of the ASCII values of a string (used only by the checker in main).
int checker_sum(char* s) {
    int sum = 0;
    for (int i = 0; s[i] != '\0'; i++) sum += s[i];
    return sum;
}

int checker_distance(char* a, char* b) {
    int d = checker_sum(a) - checker_sum(b);
    return d < 0 ? -d : d;
}

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    char** arr = (char**) malloc(n * sizeof(char*));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        arr[i] = (char*) malloc(MAX_LEN + 1);
        if (!arr[i] || scanf("%20s", arr[i]) != 1) return 1;
    }
    char str[MAX_LEN + 1];
    if (scanf("%20s", str) != 1) return 1;

    int index = exam_q2(arr, n, str);

    // Several strings can be the closest (equal distance), so the program checks your answer.
    // It prints "OK" and the number of closest strings when your index is one of them, and "WRONG" otherwise.
    int best = checker_distance(arr[0], str);
    for (int i = 1; i < n; i++) {
        int d = checker_distance(arr[i], str);
        if (d < best) best = d;
    }
    int closest = 0;
    for (int i = 0; i < n; i++) {
        if (checker_distance(arr[i], str) == best) closest++;
    }
    if (index >= 0 && index < n && checker_distance(arr[index], str) == best) {
        printf("OK %d", closest);
    } else {
        printf("WRONG");
    }
    for (int i = 0; i < n; i++) free(arr[i]);
    free(arr);
    return 0;
}

// The intensity of a string: the sum of its ASCII values.
int get_intensity(char* str) {
    int intensity = 0;
    while (*str) {
        intensity += *str;
        str++;
    }
    return intensity;
}

// The distance between two intensities.
int dist(int val1, int val2) {
    return val1 > val2 ? val1 - val2 : val2 - val1;
}

int exam_q2(char* arr[], int n, char* str) {
    int str_intensity = get_intensity(str);
    // Binary search on the intensities. We stop with two neighbours l and r around the intensity.
    int l = 0, r = n > 1 ? n - 2 : 0;
    while (l < r - 1) {
        int mid = (l + r) / 2;
        int curr = get_intensity(arr[mid]);
        if (curr == str_intensity) return mid;
        if (curr > str_intensity) r = mid;
        else l = mid;
    }
    // The closest string is one of the two that are left.
    int dist_l = dist(str_intensity, get_intensity(arr[l]));
    int dist_r = dist(str_intensity, get_intensity(arr[r]));
    return dist_l < dist_r ? l : r;
}
