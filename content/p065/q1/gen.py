import json, random
random.seed(106501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[0], [5], [1, 2], [2, 1], [1, 2, 3, 1], [2, 7, 9, 3, 1], [2, 1, 1, 2], [5, 1, 1, 5], [0, 0, 0], [3, 10, 3, 1, 2], [10000] * 20000, [0, 10000] * 2000, [1, 3, 1, 3, 100],
          [4, 1, 2, 7, 5, 3, 1], [6, 7, 1, 30, 8, 2, 4]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 500), 200])
    hi = random.choice([3, 10, 100, 10000])
    add(arr([random.randint(0, hi) for _ in range(n)]))

print(json.dumps(tests))
