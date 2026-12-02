import json, random
random.seed(2003)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([0]), fmt([1]), fmt([0, 1]), fmt([1, 0]), fmt([1, 1]), fmt([0, 0]), fmt([0, 0, 1, 1]),
         fmt([1, 1, 0, 1, 1, 0, 0]), fmt([0, 1, 0, 1]), fmt([1, 1, 1]), fmt([1] * 1000), fmt([0] * 1000),
         fmt([0, 1] * 1000), fmt([0, 1] * 1000 + [1]), fmt([1] + [0, 1] * 1000), fmt([1] * 500 + [0] * 500),
         fmt([1] * 500 + [0] * 300), fmt([0] * 300 + [1] * 500), fmt([1, 1, 1, 0]), fmt([0, 1, 1, 1]),
         fmt([1, 1, 0, 0, 0, 0, 0]), fmt([0, 0, 0, 0, 1, 0, 0, 0]), fmt([1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1]),
         fmt([1] * 50 + [0, 1] * 20 + [0] * 50), fmt([0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1])]
while len(tests) < 200:
    r = random.random()
    if r < 0.3:
        n = random.randint(1, 20)
        a = [random.randint(0, 1) for _ in range(n)]
    elif r < 0.6:  # skewed: long balanced blocks are rarer
        p = random.choice([0.1, 0.2, 0.3, 0.7, 0.8, 0.9])
        a = [1 if random.random() < p else 0 for _ in range(random.randint(5, 300))]
    elif r < 0.8:  # a balanced core between unbalanced runs
        core = [0, 1] * random.randint(1, 60)
        random.shuffle(core)
        a = [random.randint(0, 1)] * random.randint(0, 40) + core + [random.randint(0, 1)] * random.randint(0, 40)
    elif r < 0.95:
        a = [random.randint(0, 1) for _ in range(random.randint(20, 400))]
    else:
        p = random.choice([0.3, 0.5, 0.6])
        a = [1 if random.random() < p else 0 for _ in range(random.randint(1000, 3000))]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
