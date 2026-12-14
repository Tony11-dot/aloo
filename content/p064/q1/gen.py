import json, random
random.seed(106401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[1], [-1], [0], [5, -2, 5], [-2, 1, -3, 4, -1, 2, 1, -5, 4], [-3, -1, -2], [-1, -2, -3], [2, -1, 2], [1, 2, 3], [-10000] * 1000, [10000] * 20000, [10000, -10000] * 2000,
          [3, -4, 5, -1, 6], [0, 0, 0], [-1, 0, -1], [4, -1, -1, 4], [1, -100, 1, 1]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 100), random.randint(100, 500), 200])
    hi = random.choice([5, 100, 10000])
    bias = random.choice([-2, -1, 0, 0, 1])
    add(arr([max(-10000, min(10000, random.randint(-hi, hi) + bias * hi // 4)) for _ in range(n)]))

print(json.dumps(tests))
