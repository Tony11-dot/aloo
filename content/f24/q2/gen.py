import json, random
random.seed(240201)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def make(n, span):
    ab = sorted(random.sample(range(0, span + 1), n))
    return [v if (v == 0 or random.random() < 0.5) else -v for v in ab]
paper = [0, -1, -2, 4, -5, 7]
tests = [fmt(paper, -5), fmt(paper, 1), fmt(paper, 5), fmt(paper, 0), fmt(paper, 7), fmt(paper, -7), fmt(paper, 4), fmt(paper, -4), fmt(paper, -2), fmt(paper, 2), fmt(paper, 3), fmt(paper, -1), fmt(paper, 8),
  fmt([5], 5), fmt([5], -5), fmt([-5], -5), fmt([-5], 5), fmt([0], 0), fmt([0], 1), fmt([1, -2], -2), fmt([1, -2], 2), fmt([1, -2], 1), fmt([-1, 2], -1), fmt([-1, 2], 1), fmt([-3, 4, -9], 4), fmt([-3, 4, -9], -4), fmt([-3, 4, -9], 9)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200, 500])
    span = n + random.choice([0, 1, 5, 100, 100000])
    a = make(n, span)
    r = random.random()
    if r < 0.5: x = random.choice(a)
    elif r < 0.75: x = -random.choice(a)
    else: x = random.randint(-span - 1, span + 1)
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
