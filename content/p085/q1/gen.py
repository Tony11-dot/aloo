import json, random
random.seed(108501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[40, 25, 15, 1, 6, 44, 2, 200], [-3, -1, -1, -9], [7], [1, 2], [2, 1], [5, 5], [-8, -9, -7], [1, 9, 3, 9, 2]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 2000)])
    lo, hi = random.choice([(-1000000, 1000000), (-100, -1), (0, 10)])
    a = [random.randint(lo, hi) for _ in range(n)]
    if random.random() < 0.2: a[random.choice([0, n - 1])] = max(a) + 1
    add(arr(a))

print(json.dumps(tests))
