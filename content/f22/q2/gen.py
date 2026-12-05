import json, random
random.seed(220201)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def make(n, m, p, span):
    base = sorted(random.sample(range(-span, span + 1), n))
    a = []; i = 0
    while i < n:
        if n - i >= 2 and random.random() < p:
            L = random.randint(2, min(m, n - i)); a += base[i:i + L][::-1]; i += L
        else:
            a.append(base[i]); i += 1
    return a
paper = [2, 4, 11, 7, 12, 17, 41, 37, 32, 55, 64]
tests = [fmt(paper, 32), fmt(paper, 15), fmt(paper, 2), fmt(paper, 64), fmt(paper, 11), fmt(paper, 7), fmt(paper, 41), fmt(paper, 37), fmt(paper, 1), fmt(paper, 100),
  fmt([2, 1], 1), fmt([2, 1], 2), fmt([2, 1], 3), fmt([3, 2, 1], 2), fmt([3, 2, 1], 3), fmt([3, 2, 1], 1), fmt([2, 1, 4, 3], 3), fmt([2, 1, 4, 3], 4), fmt([2, 1, 4, 3], 1), fmt([1, 3, 2, 4], 3), fmt([1, 3, 2, 4], 2),
  fmt([5, 4, 3, 2, 1, 6, 7, 8], 1), fmt([5, 4, 3, 2, 1, 6, 7, 8], 6), fmt([-1, -3, -2, 0, 5, 4], -3), fmt([-1, -3, -2, 0, 5, 4], 4)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 10, 15, 25, 50, 100, 250, 500])
    m = random.randint(2, max(2, min(n - 1, random.choice([2, 3, 5, 20, 100]))))
    if m >= n: m = max(2, n - 1)
    a = make(n, m, random.choice([0.2, 0.5, 0.9, 1.0]), n * 3)
    r = random.random()
    if r < 0.8: x = random.choice(a)
    else: x = random.randint(-n * 3 - 1, n * 3 + 1)
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
