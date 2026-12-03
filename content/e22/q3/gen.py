import json, random
random.seed(2203)
def fmt(a, m, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{m} {k}"
tests = [fmt([1, 2, 3, 4, 1, 2], 2, 3), fmt([1, 2, 3, 4, 1, 2], 3, 6), fmt([5], 2, 5), fmt([5], 1, 5), fmt([5], 1, 4), fmt([5], 0, 0), fmt([5], -1, 5),
         fmt([0, 0, 0], 0, 0), fmt([0, 0, 0], 3, 0), fmt([0, 0, 0], 2, 0), fmt([1, 2, 3], 3, 6), fmt([1, 2, 3], 4, 6), fmt([1, 2, 3], -2, 0),
         fmt([-1, 1, -1, 1], 2, 0), fmt([-1, 1, -1, 1], 3, -1), fmt([1000000] * 1000, 1000, 1000000000), fmt([1000000] * 1000, 999, 999000000),
         fmt([-1000000] * 1000, 1000, -1000000000), fmt([2, 2, 2, 2], 2, 4), fmt([2, 2, 2, 2], 2, 5), fmt([3, 4], 2, 7), fmt([3, 4], 2, 8)]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(2, 30), random.randint(20, 200)])
    r = random.random()
    if r < 0.5: a = [random.randint(-3, 3) for _ in range(n)]
    elif r < 0.8: a = [random.randint(0, 5) for _ in range(n)]
    else: a = [random.randint(-1000000, 1000000) for _ in range(n)]
    c = random.random()
    if c < 0.06: m = random.randint(-3, 0)
    elif c < 0.12: m = n + random.randint(1, 3)
    elif c < 0.2: m = n
    else: m = random.randint(1, min(n, 6))
    if 1 <= m <= n and random.random() < 0.9:
        s = random.randint(0, n - m); k = sum(a[s:s + m])
    else:
        k = random.randint(-5, 15)
    if m <= 0 and random.random() < 0.6: k = 0
    t = fmt(a, m, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
