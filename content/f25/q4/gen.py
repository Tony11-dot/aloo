import json, random
random.seed(250401)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1, 11, 3, 2, 4, 5, 7, 3, 0]), fmt([1, 14, 3, 2, 4, 5, 7, 3, 0]), fmt([1, 2, 3]), fmt([0, 0, 0]), fmt([5, 5, 5]), fmt([-1, -2, -3]), fmt([1, 2, 3, 3, 2, 1]), fmt([1, 2, 3, 4, 5, 6]), fmt([1, 1, 1, 1, 1, 1]),
  fmt([0, 0, 0, 0, 0, 1]), fmt([1, 5, 9, 2, 4, 6, 3, 3, 9]), fmt([6, 6, 6, 1, 1, 1]), fmt([10, 0, 0, 5, 5, 0, 1, 9, 0]), fmt([-5, 5, 0, 7, -7, 0, 1, -1, 0]), fmt([2, 4, 6, 1, 5, 6, 3, 3, 6, 4, 4, 4])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    g = random.choice([1, 2, 2, 3, 3, 4, 4])
    hi = random.choice([1, 3, 10, 100])
    neg = random.random() < 0.4
    r = random.random()
    if r < 0.55:
        T = random.randint(-hi if neg else 0, hi * 3)
        a = []
        for _ in range(g):
            x = random.randint(-hi if neg else 0, hi); y = random.randint(-hi if neg else 0, hi)
            if not neg and x + y > T: x = y = 0
            a += [x, y, T - x - y]
        if not neg and any(v < 0 for v in a): continue
        if random.random() < 0.3:
            a[random.randrange(len(a))] += random.choice([-1, 1])        # almost
    else:
        a = [random.randint(-hi if neg else 0, hi) for _ in range(3 * g)]
    random.shuffle(a)
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
