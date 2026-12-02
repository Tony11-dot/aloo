import json, random
random.seed(9303)
M = 10**6
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([4, -1, 2, 7, -5, 3], 3), fmt([-3, -8, -2, -9], 2), fmt([1, 2, 3, 4, 5], 5), fmt([42], 1), fmt([-42], 1),
         fmt([0], 1), fmt([5, 1], 1), fmt([1, 5], 1), fmt([-5, -1], 1), fmt([-1, -5], 2), fmt([1, 2, 3, 4, 5], 1),
         fmt([1, 2, 3, 4, 5], 2), fmt([5, 4, 3, 2, 1], 2), fmt([-1, -2, -3, -4, -5], 3), fmt([3, 3, 3, 3], 2),
         fmt([M] * 2000, 2000), fmt([-M] * 2000, 2000), fmt([-M] * 600, 1), fmt([M, -M] * 300, 2),
         fmt([M, -M] * 300, 3), fmt([-M] * 599 + [M], 1), fmt([-M] * 598 + [M, M], 2), fmt([M] + [-M] * 599, 599),
         fmt([-M] * 300 + [M] * 300, 300), fmt([-M] * 301 + [M] * 299, 300), fmt([0, 0, 0, -1, 0, 0], 3),
         fmt([-7, -3, -9, -2, -8], 2), fmt([2, -9, 1, 1, 1], 3)]
while len(tests) < 200:
    r = random.random()
    n = random.choice([random.randint(1, 10), random.randint(5, 50), random.randint(20, 200)])
    if random.random() < 0.02:
        n = random.randint(800, 1500)
    k = random.choice([1, n, random.randint(1, n), random.randint(1, n), random.randint(1, max(1, n // 4))])
    if r < 0.30:     # small values
        a = [random.randint(-9, 9) for _ in range(n)]
    elif r < 0.50:   # all negative: the answer is negative
        a = [random.randint(-M, -1) for _ in range(n)]
    elif r < 0.75:   # full range
        a = [random.randint(-M, M) for _ in range(n)]
    else:            # the best window sits at the very end (or the very start)
        a = [random.randint(-1000, 100) for _ in range(n)]
        bonus = [random.randint(500, M) for _ in range(k)]
        if random.random() < 0.7:
            a[n - k:] = bonus
        else:
            a[:k] = bonus
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
