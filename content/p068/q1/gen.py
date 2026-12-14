import json, random
random.seed(106801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

L = 1000000000
for a in [[0], [5, 5], [1, 2], [2, 1], [100, 4, 200, 1, 3, 2], [0, 3, 7, 2, 5, 8, 4, 6, 0, 1], [1, 2, 0, 1], [9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6], [L, L - 1, -L, -L + 1, -L + 2],
          [L, -L], list(range(3000)), list(range(0, 4000, 2)), [7] * 20000, list(range(-L, -L + 800)) + list(range(L - 799, L + 1))]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 300), 60])
    r = random.random()
    if r < 0.5:
        base = random.randint(-L, L - 3 * n)
        a = [base + random.randint(0, int(n * random.choice([1, 1.5, 3]))) for _ in range(n)]
    elif r < 0.8:
        a = []
        while len(a) < n:
            s = random.randint(-L, L - 60); a += list(range(s, s + random.randint(1, 50)))
        a = a[:n]; random.shuffle(a)
    else:
        a = [random.randint(-L, L) for _ in range(n)]
    add(arr(a))

print(json.dumps(tests))
