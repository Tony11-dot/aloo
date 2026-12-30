import json, random
random.seed(108701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def case(a, k):
    return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"

# hand-picked edge cases
for a, k in [
    ([5], 1),
    ([-5], 1),
    ([0], 1),
    ([1, -2, 3, 4, -1], 2),
    ([-1, -2, -3, -4], 2),
    ([2, 1, 5, 1, 3, 2], 3),
    ([1, 2, 3, 4, 5], 1),
    ([1, 2, 3, 4, 5], 5),
    ([5, 4, 3, 2, 1], 2),
    ([-1000, 1000, -1000, 1000], 2),
    ([-1000] * 4, 4),
    ([1000] * 4, 4),
    ([0, 0, 0, 0], 2),
    ([3, -1, -1, -1, 3], 3),
    ([7, -3, 7, -3, 7], 1),
    ([7, -3, 7, -3, 7], 5),
    ([10, -50, 10, 10, 10], 3),
    ([-2, -1, -3, -4, -1, -2, -1, -5, -4], 4),
]:
    add(case(a, k))

while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40),
                       random.randint(40, 300), 2000 if random.random() < 0.04 else 120])
    hi = random.choice([3, 10, 100, 1000])
    neg = random.random() < 0.65
    a = [random.randint(-hi if neg else 0, hi) for _ in range(n)]
    k = random.choice([1, n, random.randint(1, n), min(n, random.randint(1, 5))])
    add(case(a, k))

print(json.dumps(tests))
