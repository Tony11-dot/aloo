import json, random
random.seed(2603)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([7, 1, 5, 3, 6, 4]), fmt([9, 7, 4, 3, 1]), fmt([2, 10, 1, 9]), fmt([5]), fmt([1, B]), fmt([B, 1]),
         fmt([5, 5, 5, 5]), fmt([1, 2]), fmt([2, 1]), fmt(list(range(1, 101))), fmt(list(range(100, 0, -1))),
         fmt([B, 1, B]), fmt([1, B, 1, B - 1]), fmt([3, 8, 1, 2]), fmt([10, 1, 2, 3, 4, 11]), fmt([10, 20, 1, 5]),
         fmt([4, 3, 2, 1, 100]), fmt([100, 1, 2, 3, 4]), fmt([1, 1000, 999, 2, 1001]), fmt([B] * 100), fmt([7, 2, 9, 1, 3, 4, 2, 8]),
         fmt([6, 5, 10, 1, 2, 3, 4, 5, 6, 7]), fmt([2, 4, 1, 3]), fmt([B - 1, B, 1, 2])]
while len(tests) < 200:
    r = random.random()
    n = random.choice([random.randint(2, 10), random.randint(5, 50), random.randint(50, 200), random.randint(200, 350)])
    if r < 0.3:      # random walk prices
        a, v = [], random.randint(1, B)
        for _ in range(n):
            a.append(v); v = max(1, min(B, v + random.randint(-B // 20, B // 20)))
    elif r < 0.5:    # small prices with many repeats
        m = random.randint(3, 60)
        a = [random.randint(1, m) for _ in range(n)]
    elif r < 0.65:   # mostly falling, with a few short rallies
        a, v = [], random.randint(B // 2, B)
        for _ in range(n):
            a.append(v); v = max(1, v - random.randint(-50, 400))
    elif r < 0.8:    # the global minimum comes after the global maximum
        a = [random.randint(1000, 2000) for _ in range(n)]
        i = random.randrange(n // 2 + 1); a[i] = 5000
        j = random.randint(i, n - 1)
        if j != i: a[j] = 1
    else:
        a = [random.randint(1, B) for _ in range(n)]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
