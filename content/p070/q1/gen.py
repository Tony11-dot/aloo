import json, random
random.seed(107001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

M = 2147483647
for a in [[1], [2], [0], [-1], [1, 1], [2, 2], [1, 2, 0], [3, 4, -1, 1], [7, 8, 9, 11, 12], [1, 2, 3], [2, 1], [M, -M - 1, 1], [-M - 1], [M], list(range(1, 20001)),
          list(range(3000, 0, -1)), [1] * 3000, list(range(2, 3002)), [0, 2, 2, 1, 1], [5, 3, 1, 2, 2, 4, 7]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 500), 200])
    r = random.random()
    if r < 0.5:
        a = list(range(1, n + 1)); random.shuffle(a)
        for _ in range(random.randint(1, 3)): a[random.randrange(n)] = random.choice([0, -5, n + 7, random.randint(1, n), M, -M - 1])
    elif r < 0.8:
        a = [random.randint(-3, n + 3) for _ in range(n)]
    else:
        a = [random.randint(-M - 1, M) for _ in range(n)]
    add(arr(a))

print(json.dumps(tests))
