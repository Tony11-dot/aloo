import json, random, string
L = string.ascii_lowercase
IMAX = 2147483647
IMIN = -2147483648
def fc(a): return f"{len(a)}\n{' '.join(a)}"
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = []
def add(t):
    if t not in tests: tests.append(t)
random.seed(3731)
for a in [[5, 3, 5, 1, 3, 5], [2, 2, 2, 2], [-1, 4, -1, 4, 0], [7], [0], [5, 5], [1, 2], [2, 1], [-1, -1, -2, -2],
          [-2, -1, -2, -1], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [IMAX, IMIN, IMAX, IMIN, 0], [1, 2, 1, 2, 1, 2],
          [1, 1, 2, 2, 3, 3], [3, 1, 3, 1, 3, 1, 2], [9, 1, 9, 1, 5, 5, 5, 1], [1] * 500 + [2] * 500, list(range(1000)),
          list(range(500)) * 2, [3, 2, 3, 1, 2, 1]]:
    add(fi(a))

def rnd():
    n = random.choice([random.randint(1, 8)] * 3 + [random.randint(1, 40)] * 3 + [random.randint(100, 400), 1000])
    lo, hi = random.choice([(0, 2), (-3, 3), (1, 9), (-50, 50), (0, 20), (-1000, 1000), (-100000, 100000), (1, 3)])
    return [random.randint(lo, hi) for _ in range(n)]
while len(tests) < 205:
    add(fi(rnd()))

print(json.dumps(tests))
