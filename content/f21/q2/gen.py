import json, random
random.seed(210201)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def make(k, n, span):
    return sorted(random.sample(range(1, span + 1), k), reverse=True) + [0] * (n - k)
paper = [30, 24, 17, 11, 9] + [0] * 9
tests = [fmt(paper, 17), fmt(paper, 5), fmt(paper, 30), fmt(paper, 9), fmt(paper, 31), fmt(paper, 10), fmt(paper, 1),
  fmt([5, 0, 0], 5), fmt([5, 0, 0], 4), fmt([5, 0, 0], 6), fmt([5, 0, 0], 1), fmt([9, 4, 0, 0, 0], 4), fmt([9, 4, 0, 0, 0], 9), fmt([9, 4, 0, 0, 0], 5),
  fmt([3, 2, 1, 0, 0, 0, 0], 1), fmt([3, 2, 1, 0, 0, 0, 0], 3), fmt([3, 2, 1, 0, 0, 0, 0], 2), fmt([3, 2, 1, 0, 0, 0, 0], 4),
  fmt(make(100, 201, 100), 1), fmt(make(100, 201, 100), 100), fmt(make(100, 201, 100), 50), fmt(make(100, 2000, 100), 77), fmt(make(1, 2000, 5), 3)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([3, 4, 5, 6, 7, 8, 10, 13, 16, 21, 33, 50, 100, 200, 400])
    if random.random() < 0.02: n = 2000
    k = random.choice([1, 1, 2, max(1, (n - 1) // 2), max(1, (n - 1) // 4), random.randint(1, (n - 1) // 2)])
    k = min(k, (n - 1) // 2)
    span = k + random.choice([0, 1, 5, 100, 100000])
    a = make(k, n, span)
    r = random.random()
    if r < 0.85: x = random.choice(a[:k])
    elif r < 0.9: x = a[0] + 1
    elif r < 0.95: x = max(1, a[k - 1] - 1)
    else: x = random.randint(1, span + 2)
    if x < 1: continue
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
