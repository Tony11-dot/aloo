import json, random
random.seed(2403)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([0, 5, 0, -2, 3, 0, 7]), fmt([3, 1, 4, 1]), fmt([0, 0, 9, 0, 8]), fmt([0]), fmt([7]), fmt([-7]),
         fmt([0, 1]), fmt([1, 0]), fmt([0, 0]), fmt([0, 0, 1]), fmt([0, 0, 0, 0, 5, 6, 7]), fmt([5, 0, 0, 0, 0, 6]),
         fmt([1, 2, 3, 0, 0, 0]), fmt([0, 0, 0, 1, 2, 3]), fmt([0, -1, 0, -2, 0, -3, 0]), fmt([B, 0, -B, 0, B - 1]),
         fmt([0] * 50 + [1]), fmt([1] + [0] * 50 + [2]), fmt([0, 1] * 100), fmt([1, 0] * 100),
         fmt([0] * 500 + list(range(1, 501))), fmt(list(range(1, 11)) + [0] + list(range(11, 21))),
         fmt([4, 0, 3, 0, 2, 0, 1]), fmt([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])]
while len(tests) < 200:
    r = random.random()
    n = random.choice([random.randint(2, 10), random.randint(5, 40), random.randint(20, 150), random.randint(150, 600)])
    p = random.choice([0.1, 0.3, 0.5, 0.7, 0.9])
    if r < 0.4:
        a = [0 if random.random() < p else random.randint(-9, 9) or 1 for _ in range(n)]
    elif r < 0.7:
        a = [0 if random.random() < p else random.choice([-1, 1]) * random.randint(1, B) for _ in range(n)]
    elif r < 0.85:   # blocks of zeros
        a = []
        while len(a) < n:
            a += [0] * random.randint(1, 6) if random.random() < 0.5 else [random.randint(-100, 100) or 5 for _ in range(random.randint(1, 6))]
        a = a[:n]
    else:            # zeros mostly at the end, with a few stragglers
        a = [random.randint(1, 1000) for _ in range(n)] + [0] * random.randint(1, 20)
        for _ in range(random.randint(1, 3)):
            a.insert(random.randrange(len(a)), 0)
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
