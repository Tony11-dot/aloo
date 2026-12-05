import json, random
random.seed(230201)
def fmt(a, s):
    c = []; t = 0
    for v in a: t += v; c.append(t)
    return f"{len(a)}\n{' '.join(map(str, c))}\n{s}"
paper = [1, 0, 4, 2, 2, 5]
tests = [fmt(paper, 6), fmt(paper, 1), fmt(paper, 14), fmt(paper, 15), fmt(paper, 4), fmt(paper, 2), fmt(paper, 3), fmt(paper, 5), fmt(paper, 13), fmt(paper, 8), fmt(paper, 100),
  fmt([5], 5), fmt([5], 4), fmt([5], 6), fmt([0], 1), fmt([0, 0, 0], 1), fmt([0, 3, 0], 3), fmt([3, 0, 0], 3), fmt([0, 0, 3], 3), fmt([2, 2, 2], 4), fmt([2, 2, 2], 6), fmt([2, 2, 2], 2), fmt([2, 2, 2], 5), fmt([1, 1, 1, 1], 2),
  fmt([7, 1, 2], 10), fmt([7, 1, 2], 3), fmt([7, 1, 2], 8), fmt([1000] * 50, 5000), fmt([1000] * 50, 50000), fmt([1000] * 50, 50001)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200])
    hi = random.choice([1, 3, 10, 100, 1000])
    z = random.choice([0, 0.2, 0.5])
    a = [0 if random.random() < z else random.randint(1, hi) for _ in range(n)]
    r = random.random()
    if r < 0.7:
        l = random.randrange(n); rr = random.randrange(l, n); s = sum(a[l:rr + 1])
        if s == 0: continue
    elif r < 0.85: s = random.randint(1, max(1, sum(a) + 3))
    else: s = sum(a) + random.randint(0, 2)
    if s < 1: continue
    t = fmt(a, s)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
