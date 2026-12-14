import json, random
random.seed(106901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[0], [5], [1, 0, 1], [2, 0, 1], [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], [4, 2, 0, 3, 2, 5], [3, 0, 0, 2, 0, 4], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [5, 1, 5, 1, 5],
          [0, 0, 0], [10000, 0, 10000], [10000] + [0] * 19998 + [10000], [10000, 0] * 2000, list(range(2000)) + list(range(2000, 0, -1)), [2, 0, 2, 0, 2, 0, 2], [6, 0, 1, 0, 3, 0, 2]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 500), 200])
    hi = random.choice([3, 10, 100, 10000])
    r = random.random()
    if r < 0.6:
        a = [random.randint(0, hi) for _ in range(n)]
    else:
        peak = random.randrange(n); a = [max(0, hi - abs(k - peak) * random.randint(0, 3) - random.randint(0, hi // 3 + 1)) for k in range(n)]
    add(arr(a))

print(json.dumps(tests))
