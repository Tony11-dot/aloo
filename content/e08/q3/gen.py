import json, random
random.seed(8303)
IMIN, IMAX = -2**31, 2**31 - 1
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([3, 1, 2]), fmt([5, 4, 3, 2, 1]), fmt([2, 2, 1, 2]), fmt([42]), fmt([1, 2]), fmt([2, 1]), fmt([7, 7]),
         fmt([IMAX, IMIN]), fmt([IMIN, IMAX]), fmt([IMAX, -1]), fmt([-1, IMAX]), fmt([IMIN, 1]), fmt([1, IMIN]),
         fmt([IMAX, IMIN, IMAX, IMIN]), fmt([0, IMIN, IMAX, 0]), fmt([5] * 50), fmt(list(range(2000))),
         fmt(list(range(2000, 0, -1))), fmt([3, 3, 2, 2, 1, 1]), fmt([1, 1, 2, 2, 3, 3]), fmt([-1, -2, -3]),
         fmt([2, 1] * 1000), fmt([IMAX - i for i in range(300)]), fmt([IMIN + i * 7_000_000 for i in range(600)][::-1])]
while len(tests) < 200:
    r = random.random()
    n = random.choice([random.randint(1, 8), random.randint(2, 30), random.randint(2, 200)])
    if random.random() < 0.05:
        n = random.randint(800, 2000)
    if r < 0.30:      # small values: many duplicates
        a = [random.randint(0, 5) for _ in range(n)]
    elif r < 0.55:    # full int range: differences overflow
        a = [random.randint(IMIN, IMAX) for _ in range(n)]
    elif r < 0.70:    # mixed signs, extremes
        a = [random.choice([IMIN, IMAX, 0, -1, 1, random.randint(IMIN, IMAX)]) for _ in range(n)]
    elif r < 0.85:    # nearly sorted
        a = sorted(random.randint(-1000, 1000) for _ in range(n))
        for _ in range(random.randint(1, 3)):
            i, j = random.randrange(n), random.randrange(n)
            a[i], a[j] = a[j], a[i]
    else:             # nearly reverse sorted
        a = sorted((random.randint(-10**6, 10**6) for _ in range(n)), reverse=True)
        for _ in range(random.randint(0, 3)):
            i, j = random.randrange(n), random.randrange(n)
            a[i], a[j] = a[j], a[i]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
