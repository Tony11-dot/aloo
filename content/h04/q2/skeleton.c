#include <stdio.h>
#include <stdbool.h>
#include <stdlib.h>

#define MAX_LEN 5000

int** groupPackages(int* cities, int* packages, int n, int** p_row_sizes, int* p_num_rows);
void freeGroups(int** groups, int* row_sizes, int num_rows);

int main() {
    int n = 0;
    if (scanf("%d", &n) != 1) {
        return 0;
    }
    int cities[MAX_LEN] = {0};
    int packages[MAX_LEN] = {0};
    for (int i = 0; i < n; i++) {
        scanf("%d", &cities[i]);
    }
    for (int i = 0; i < n; i++) {
        scanf("%d", &packages[i]);
    }
    int* row_sizes = NULL;
    int num_rows = 0;
    int** groups = groupPackages(cities, packages, n, &row_sizes, &num_rows);
    for (int r = 0; r < num_rows; r++) {
        for (int k = 0; k < row_sizes[r]; k++) {
            if (k > 0) {
                printf(" ");
            }
            printf("%d", groups[r][k]);
        }
        printf("\n");
    }
    freeGroups(groups, row_sizes, num_rows);
    return 0;
}

int** groupPackages(int* cities, int* packages, int n, int** p_row_sizes, int* p_num_rows) {
    // Write your code here.
    *p_row_sizes = NULL;
    *p_num_rows = 0;
    return NULL;
}

void freeGroups(int** groups, int* row_sizes, int num_rows) {
    // Write your code here.
}
