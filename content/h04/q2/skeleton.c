#include <stdio.h>
#include <stdlib.h>

int** groupPackages(int* cities, int* packages, int n,
                    int** p_row_sizes, int* p_num_rows);
void freeGroups(int** groups, int* row_sizes, int num_rows);

// DO NOT CHANGE THE PROVIDED INPUT AND OUTPUT FUNCTIONS OR MAIN.
static int* readArray(int n) {
    int* values = calloc((size_t)n, sizeof(*values));
    if (values == NULL) {
        return NULL;
    }
    for (int i = 0; i < n; ++i) {
        if (scanf("%d", &values[i]) != 1) {
            free(values);
            return NULL;
        }
    }
    return values;
}

static void printGroups(int** groups, const int* row_sizes, int num_rows) {
    for (int i = 0; i < num_rows; ++i) {
        for (int j = 0; j < row_sizes[i]; ++j) {
            if (j > 0) {
                printf(" ");
            }
            printf("%d", groups[i][j]);
        }
        printf("\n");
    }
}

static void processPackages(int* cities, int* packages, int n) {
    int num_rows = 0;
    int* row_sizes = NULL;
    int** groups = groupPackages(cities, packages, n, &row_sizes, &num_rows);

    if (groups != NULL) {
        printGroups(groups, row_sizes, num_rows);
        freeGroups(groups, row_sizes, num_rows);
    }
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) {
        return 0;
    }

    int* cities = readArray(n);
    int* packages = cities != NULL ? readArray(n) : NULL;
    if (packages != NULL) {
        processPackages(cities, packages, n);
    }
    free(cities);
    free(packages);
    return 0;
}

// Add your helper functions below this line.

int** groupPackages(int* cities, int* packages, int n,
                    int** p_row_sizes, int* p_num_rows) {
    // TODO: Complete the function
    // You may use helper functions!

    return NULL;
}

void freeGroups(int** groups, int* row_sizes, int num_rows) {
    // TODO: Complete the function
    // You may use helper functions!

    return;
}
