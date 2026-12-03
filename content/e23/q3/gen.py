import json, random
random.seed(2303)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([1, 5, 2, 3, 1], 2), fmt([1, 5, 2, 3, 1], 10), fmt([1, 5, 2, 3, 1], 1), fmt([1, 5, 2, 3, 1], 3), fmt([1, 5, 2, 3, 1], 5), fmt([1, 5, 2, 3, 1], 6),
         fmt([9], 1), fmt([9], 5), fmt([-9], 3), fmt([-3, -5, -1, -4], 2), fmt([-3, -5, -1, -4], 3), fmt([1, 2, 3, 4], 2), fmt([4, 3, 2, 1], 2), fmt([4, 3, 2, 1], 4),
         fmt([7, 7, 7], 2), fmt([1000000000, -1000000000, 5], 2), fmt([5, 1, 1, 1, 1, 1], 3), fmt([1, 1, 1, 1, 1, 5], 3), fmt(list(range(1000)), 500), fmt(list(range(1000, 0, -1)), 2000)]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(3, 30), random.randint(20, 300)])
    r = random.random()
    if r < 0.5: a = [random.randint(-9, 9) for _ in range(n)]
    elif r < 0.75: a = [random.randint(-9, -1) for _ in range(n)]
    else: a = [random.randint(-10**9, 10**9) for _ in range(n)]
    k = random.choice([1, 2, 3, random.randint(1, 6), random.randint(1, n + 2), n, n + 1, 2000])
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
