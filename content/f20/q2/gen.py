import json, random
random.seed(200201)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([20, 19, 18, 17, 24, 23, 21, 19, 21]), fmt([1, 2]), fmt([5, 1, 6]), fmt([5, 5, 6]), fmt([5, 6, 6]), fmt([3, 2, 1, 4]), fmt([3, 9, 8, 7, 6, 5, 4]), fmt([10, 9, 8, 7, 6, 5, 11]),
  fmt([0, 0, 0, 0, 0, 1]), fmt([0, 1, 1, 1, 1, 1]), fmt([1, 0, 1, 0, 1, 0, 1, 0, 2]), fmt([100, 50, 30, 10, 5, 4, 3, 2, 1, 101]), fmt([7, 6, 7, 6, 7, 6, 7, 6, 8])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 12, 20, 50, 100, 300])
    span = random.choice([1, 3, 10, 100, 100000])
    mode = random.random()
    if mode < 0.35:
        a = [random.randint(0, span) for _ in range(n)]
    elif mode < 0.7:
        a = sorted((random.randint(0, span) for _ in range(n)), reverse=True)
        for _ in range(random.choice([1, 1, 2, 4])):
            i = random.randrange(1, n); a[i] = a[i - 1] + random.randint(1, 3)
    else:
        a = sorted((random.randint(0, span) for _ in range(n)), reverse=True)
    a[0] = min(a[0], max(0, a[-1] - 1)) if a[0] >= a[-1] else a[0]
    if a[0] >= a[-1]:
        a[-1] = a[0] + random.randint(1, 3)
    if not a[0] < a[-1]: continue
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
