import json, random
random.seed(2203)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
M = 10000
tests = [fmt([3, 1, 2, 1, 4, 1], 5), fmt([7, 8, 9, 10], 6), fmt([2, 2, 2, 2, 2], 10), fmt([1], 1), fmt([2], 1),
         fmt([5], 1000000000), fmt([M] * 1000, 1000000000), fmt([M] * 1000, M - 1), fmt([M] * 1000, M),
         fmt([M] * 1000, 5 * M), fmt([1] * 2000, 1000), fmt([1] * 2000, 1999), fmt(list(range(1, 101)), 100),
         fmt(list(range(100, 0, -1)), 100), fmt(list(range(1, 101)), 5050), fmt(list(range(1, 101)), 5049),
         fmt([1, 1, 1, 9, 1, 1, 1, 1], 4), fmt([9, 1, 1, 1, 1, 9], 3), fmt([4, 4, 1, 1, 1, 1], 4),
         fmt([5, 1, 1, 5, 1, 1, 1], 7), fmt([3, 3, 3], 2), fmt([1, 2, 3, 4, 5], 9), fmt([6, 1, 1, 6, 1, 1, 1, 1], 6),
         fmt([2, 7, 1, 1, 1, 7, 2, 2, 2, 2], 9), fmt([M, 1, M, 1, 1, M], M - 1)]
while len(tests) < 200:
    r = random.random()
    if r < 0.3:
        n = random.randint(1, 30); a = [random.randint(1, 10) for _ in range(n)]
    elif r < 0.55:
        n = random.randint(10, 300); a = [random.randint(1, 100) for _ in range(n)]
    elif r < 0.7:   # mostly small with a few huge "walls"
        n = random.randint(10, 400); a = [M if random.random() < 0.1 else random.randint(1, 20) for _ in range(n)]
    elif r < 0.85:
        n = random.randint(100, 1000); a = [random.randint(1, M) for _ in range(n)]
    else:
        n = random.randint(1, 60); a = [random.randint(1, M) for _ in range(n)]
    i = random.randrange(n); j = random.randrange(i, n)
    w = sum(a[i:j + 1])
    k = random.choice([w, w, w + random.randint(1, 3), max(1, w - random.randint(1, 3)), random.randint(1, sum(a)),
                       max(1, min(a) - 1) if random.random() < 0.3 else w])
    t = fmt(a, k)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
