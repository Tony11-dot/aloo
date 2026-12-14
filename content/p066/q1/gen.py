import json, random
random.seed(106601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[1, 1], [0, 0], [5, 0], [1, 8, 6, 2, 5, 4, 8, 3, 7], [4, 3, 2, 1, 4], [1, 2, 1], [1, 2, 4, 3], [2, 3, 4, 5, 18, 17, 6], [10000] * 20000, list(range(1, 3001)), list(range(3000, 0, -1)),
          [1] + [10000] * 2 + [1], [0] * 50 + [9, 9] + [0] * 50]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 100), random.randint(100, 500), 200])
    hi = random.choice([3, 20, 1000, 10000])
    add(arr([random.randint(0, hi) for _ in range(n)]))

print(json.dumps(tests))
