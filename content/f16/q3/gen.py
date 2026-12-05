import json, random
random.seed(160301)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([2, 6, 4, 8, 10, 9, 15]), fmt([1, 2, 3, 4]), fmt([3, 4, 7, 6]), fmt([1]), fmt([2, 1]), fmt([1, 2]), fmt([5, 4, 3, 2, 1]), fmt([1, 1, 1, 1]),
  fmt([1, 2, 2, 3]), fmt([1, 3, 2, 2, 4]), fmt([2, 2, 1, 1]), fmt([1, 5, 6, 3, 7]), fmt([1, 5, 6, 3, 2, 7]), fmt([3, 1, 2, 4, 5]), fmt([1, 2, 3, 5, 4]),
  fmt([-1, -5, 0, 3]), fmt([4, 3, 1, 2, 5, 6, 0]), fmt([1, 4, 3, 5, 5, 2, 9]), fmt([10, 1, 2, 3, 4, 5, 6, 7, 8, 9]), fmt([2, 3, 4, 5, 6, 7, 8, 9, 10, 1])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 12, 20, 50, 150, 300])
    span = random.choice([2, 5, 20, 1000])
    mode = random.random()
    a = sorted(random.randint(-span, span) for _ in range(n))
    if mode < 0.15: a = [random.randint(-span, span) for _ in range(n)]
    elif mode < 0.8:
        for _ in range(random.choice([1, 1, 2, 3])):
            i = random.randrange(n); j = min(n - 1, i + random.randint(1, 4))
            a[i], a[j] = a[j], a[i]
    elif mode < 0.9:
        i = random.randrange(n); j = random.randrange(i, n)
        a[i:j + 1] = reversed(a[i:j + 1])
    if a == sorted(a) and sum(1 for x in tests if False) == 0 and random.random() < 0.8: continue
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
