import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3831)
for a in [[6, 6, 2, 2, 6, 6, 1, 1], [3, 1, 4, 1, 5], [8, -1, -1, -1, -1, 8, 8], [2, 2, 5, 5, 5, 2, 2], [7], [4], [5, 5],
          [1, 2], [2, 1], [-1, -1, -2, -2], [-2, -1, -2, -1], [3, 3, 3, 3], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1],
          [IMAX, IMAX, IMIN, IMIN], [IMIN, IMAX], [1, 1, 2, 2, 3, 3], [3, 1, 1, 2, 2], [1, 2, 2, 3, 3, 3],
          [9, 1, 9, 1, 5, 5, 5, 1], [1, 2, 2, 1, 1, 1, 2, 2, 2, 2], [1] * 500 + [2] * 500, [2] * 499 + [1] * 501,
          list(range(1000)), [4, 4, 4, 1, 4, 4, 4, 1, 1], [1, 1, 2, 2, 2, 1, 1, 1, 1, 1]]:
    add(fi(a))
def runs():
    lo, hi = random.choice([(1, 3), (-3, 3), (1, 9), (-50, 50), (1, 20), (-1000, 1000)])
    a = []; prev = None
    for _ in range(random.choice([1, 2, 3, 4, 5, 8, 12, 30, 100])):
        v = random.randint(lo, hi)
        if random.random() < 0.85 and v == prev: v = lo + (v - lo + 1) % (hi - lo + 1)
        a += [v] * random.choice([1, 1, 2, 2, 3, 4, random.randint(1, 10)])
        prev = v
    return a[:1000]
while len(tests) < 205:
    add(fi(runs()))

print(json.dumps(tests))
