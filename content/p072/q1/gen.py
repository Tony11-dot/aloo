import json, random
random.seed(107201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[3, 9, 2, 9, 1], [-4, -2, -8], [7], [-5], [1, 2, 3, 4], [4, 3, 2, 1], [5, 5, 5], [-1, -1, -3], [0, -1], [2, 10]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 80), random.randint(80, 1000)])
    lo, hi = random.choice([(-1000000, 1000000), (-50, -1), (0, 5), (-20, 20)])
    a = [random.randint(lo, hi) for _ in range(n)]
    if random.random() < 0.25:
        a[-1] = max(a) + random.randint(0, 3)
    add(arr(a))

print(json.dumps(tests))
