import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3631)
for a in [[4, 1, 4, 2, 1, 3, 4], [3, 5, 5, 3, -2, 1], [9, 9, 9], [-8], [7], [0], [5, 5], [1, 2], [2, 1], [-1, -1, -2, -2],
          [-2, -1, -2, -1], [3, 3, 3, 3], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [IMAX, IMAX, IMIN, IMIN, 3], [IMIN, IMAX],
          [1, 1, 2, 2, 3, 3], [3, 3, 2, 2, 1, 1, 0], [9, 1, 9, 1, 5, 5, 5, 1], [-5, -5, -5, 4, 4, 4, 4, 9, 9, 9, 9],
          [6, 6, 8, 8, 8, 6, 6, 8, 2, 7], [1] * 500 + [2] * 500, [2] * 500 + [1] * 499 + [3], list(range(1000)),
          [4, 4, 7, 4, 7, 9, 9, 9, 9, 1, 1]]:
    add(fi(a))

def rnd():
    n = random.choice([random.randint(1, 8)] * 3 + [random.randint(1, 40)] * 3 + [random.randint(100, 400), 1000])
    lo, hi = random.choice([(0, 2), (-3, 3), (1, 9), (-50, 50), (0, 20), (-1000, 1000), (-100000, 100000), (1, 3)])
    return [random.randint(lo, hi) for _ in range(n)]
while len(tests) < 205:
    add(fi(rnd()))

print(json.dumps(tests))
