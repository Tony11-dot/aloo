#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

#define DONT_KNOW "I_dont_know"
void printIDontKnow() {
    printf("%s", DONT_KNOW);
    exit(0);
}

#define N 6

bool exam_q4(int max_dists[N][N], int perm[N]);

//Uncomment the first line in main if you don't know the answer.
//Otherwise, do not change main!!!
int main() {
    // printIDontKnow();

    int max_dists[N][N];
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            if (scanf("%d", &max_dists[i][j]) != 1) return 1;
        }
    }
    int perm[N];
    for (int i = 0; i < N; i++) perm[i] = -1;

    bool result = exam_q4(max_dists, perm);

    // Several arrangements can be correct, so the program checks yours. It counts all the valid arrangements
    // (by trying every assignment of positions). When you return false it prints 0. When you return true it
    // prints "1 valid K" if perm is a valid arrangement (K is the number of valid arrangements, they come in
    // pairs of mirror images) and "1 invalid K" otherwise.
    int valid_count = 0;
    int codes = 1;
    for (int i = 0; i < N; i++) codes *= N;
    for (int code = 0; code < codes; code++) {
        int pos[N];                         // pos[city] = its position in the row
        int rest = code;
        int used = 0;
        for (int city = 0; city < N; city++) {
            pos[city] = rest % N;
            rest /= N;
            used |= 1 << pos[city];
        }
        if (used != (1 << N) - 1) continue;  // not a permutation
        bool ok = true;
        for (int a = 0; a < N && ok; a++) {
            for (int b = a + 1; b < N && ok; b++) {
                int between = (pos[a] > pos[b] ? pos[a] - pos[b] : pos[b] - pos[a]) - 1;
                if (between > max_dists[a][b]) ok = false;
            }
        }
        if (ok) valid_count++;
    }
    if (!result) {
        printf("0");
    } else {
        int pos[N];
        bool ok = true;
        for (int i = 0; i < N; i++) pos[i] = -1;
        for (int i = 0; i < N; i++) {
            if (perm[i] < 0 || perm[i] >= N || pos[perm[i]] != -1) { ok = false; break; }
            pos[perm[i]] = i;
        }
        for (int a = 0; a < N && ok; a++) {
            for (int b = a + 1; b < N && ok; b++) {
                int between = (pos[a] > pos[b] ? pos[a] - pos[b] : pos[b] - pos[a]) - 1;
                if (between > max_dists[a][b]) ok = false;
            }
        }
        printf(ok ? "1 valid %d" : "1 invalid %d", valid_count);
    }
    return 0;
}

// Can `city` be put at position `loc`, given the cities already placed at positions 0 .. loc - 1?
bool can_place(int max_dists[N][N], int perm[N], bool placed[N], int loc, int city) {
    if (placed[city]) return false;
    for (int i = loc - 1; i >= 0 && i < loc; i++) {
        int between = loc - i - 1;                 // cities between position i and position loc
        if (between > max_dists[perm[i]][city]) return false;
    }
    return true;
}

// Fill positions loc .. N - 1; returns true as soon as one complete arrangement is found.
bool place_from(int max_dists[N][N], int perm[N], bool placed[N], int loc) {
    if (loc == N) return true;
    for (int city = 0; city < N; city++) {
        if (can_place(max_dists, perm, placed, loc, city)) {
            placed[city] = true;
            perm[loc] = city;
            if (place_from(max_dists, perm, placed, loc + 1)) return true;
            placed[city] = false;                  // take it back and try another city
        }
    }
    return false;
}

bool exam_q4(int max_dists[N][N], int perm[N]) {
    bool placed[N] = {false};
    return place_from(max_dists, perm, placed, 0);
}
