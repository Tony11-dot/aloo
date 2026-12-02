import json, random
random.seed(1703)
M = 10**6
def fmt(a, k):
    a = sorted(a)
    return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([1, 1, 2, 3, 3, 3], 4), fmt([1, 1, 2, 3, 3, 3], 6), fmt([-2, 0, 1, 3, 5], 3),
         fmt([5], 10), fmt([5], 5), fmt([5, 5], 10), fmt([5, 5], 9), fmt([1, 2], 3), fmt([1, 2], 4),
         fmt([1, 1, 2, 3, 3, 3], 2), fmt([1, 1, 2, 3, 3, 3], 5), fmt([1, 1, 2, 3, 3, 3], 3),
         fmt([5] * 10, 10), fmt([5] * 10, 11), fmt([0] * 50, 0), fmt([0] * 50, 1),
         fmt([-3, -3, -1, 0, 0, 1, 3, 3, 3], 0), fmt([1, 1, 1, 2, 2, 2, 2, 3, 3, 3], 4),
         fmt([1, 1, 3, 3, 3, 5, 5], 6), fmt([2, 2, 2, 2, 4, 4, 4], 6), fmt([2, 2, 2, 2, 4, 4, 4], 8),
         fmt([2, 2, 2, 2, 4, 4, 4], 4), fmt([-M, M], 0), fmt([-M] * 3 + [M] * 3, 0),
         fmt([M] * 100, 2 * M), fmt([-M] * 100, -2 * M), fmt([-M] * 100, 2 * M),
         fmt([7] * 10000, 14), fmt(list(range(1, 2001)), 2001), fmt(list(range(1, 2001)), 2000),
         fmt([i // 3 for i in range(3000)], 999), fmt([i // 7 for i in range(1400)], 200)]
while len(tests) < 200:
    r = random.random()
    if r < 0.3:  # tiny value range: many duplicates, often k = 2 * (some value)
        n = random.randint(2, 40)
        lo = random.randint(-5, 3)
        a = [random.randint(lo, lo + random.randint(1, 6)) for _ in range(n)]
    elif r < 0.5:  # blocks of equal values
        a = []
        v = random.randint(-50, 0)
        for _ in range(random.randint(1, 15)):
            v += random.randint(1, 4)
            a += [v] * random.randint(1, 8)
    elif r < 0.7:
        n = random.randint(1, 300)
        a = [random.randint(-100, 100) for _ in range(n)]
    elif r < 0.95:
        n = random.randint(1, 150)
        a = [random.randint(-M, M) for _ in range(n)]
    else:  # large, with a small value range
        n = random.randint(500, 1500)
        w = random.randint(5, 200)
        a = [random.randint(-w, w) for _ in range(n)]
    a.sort()
    c = random.random()
    if c < 0.6 and len(a) >= 2:
        i, j = random.sample(range(len(a)), 2)
        k = a[i] + a[j]
    elif c < 0.8:
        k = 2 * random.choice(a)
    else:
        k = random.randint(2 * a[0], 2 * a[-1])
    t = fmt(a, k)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
