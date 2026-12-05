#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define MAX_GROUPS 4

int exam_q4(int arr[], int n);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int n;
    if (scanf("%d", &n) != 1) return 1;
    int* arr = (int*) malloc(n * sizeof(int));
    if (!arr) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int total = 0;
    for (int i = 0; i < n; i++) total += arr[i];

    printf("%d %d", exam_q4(arr, n), total);
    free(arr);
    return 0;
}

// Put arr[index], arr[index + 1], ... into the groups. count[g] and sum[g] describe group g so far.
bool fill_groups(int arr[], int n, int index, int target, int groups, int count[], int sum[]) {
    if (index == n) return true;     // every group got 3 numbers, and each full group has the target sum
    for (int g = 0; g < groups; g++) {
        if (count[g] == 3) continue;
        if (count[g] == 2 && sum[g] + arr[index] != target) continue;   // the triple would be complete
        if (count[g] == 0 && g > 0 && count[g - 1] == 0) break;        // empty groups are all the same
        count[g]++;
        sum[g] += arr[index];
        if (fill_groups(arr, n, index + 1, target, groups, count, sum)) return true;
        count[g]--;
        sum[g] -= arr[index];
    }
    return false;
}

int exam_q4(int arr[], int n) {
    int groups = n / 3;
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += arr[i];
    }
    if (total % groups != 0) return false;           // the triples cannot share one sum

    int count[MAX_GROUPS] = {0};
    int sum[MAX_GROUPS] = {0};
    return fill_groups(arr, n, 0, total / groups, groups, count, sum);
}
