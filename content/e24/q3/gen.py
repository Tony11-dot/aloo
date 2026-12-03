import json, random
random.seed(2403)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1, 2, 3]), fmt([5, 5, 5]), fmt([1, 2, 2, 3]), fmt([7]), fmt([1, 2]), fmt([2, 1]), fmt([4, 4]), fmt([1, 1, 2]), fmt([1, 2, 2]), fmt([3, 1, 2]),
         fmt([-1, 0, 1]), fmt([-5, -5, -5, 5, 5]), fmt([1, 2, 3, 4]), fmt([1, 2, 3, 4, 5]), fmt([5, 4, 3, 2, 1]), fmt([1, 1, 2, 3, 3]), fmt([1, 1, 1, 2, 3, 3, 3]),
         fmt([1000000000, -1000000000, 0]), fmt([2, 2, 2, 1, 3]), fmt([2, 2, 2, 1, 1, 3, 3]), fmt([1] * 500 + [2] * 500)]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(3, 30), random.randint(20, 200)])
    r = random.random()
    if r < 0.75:
        k = random.choice([1, 3, 5, 7, 3, 5])
        vals = sorted(random.sample(range(-20, 20), k))
        half = [random.randint(1, 4) for _ in range(k // 2)]
        cnt = half + [random.randint(1, 4)] + half[::-1] if k % 2 else half + half[::-1]
        if random.random() < 0.3 and len(cnt) > 1: cnt[random.randrange(len(cnt))] += 1
        a = [v for v, c in zip(vals, cnt) for _ in range(c)]
        random.shuffle(a)
    elif r < 0.85: a = [random.randint(-3, 3) for _ in range(n)]
    elif r < 0.93: a = [random.randint(0, 10) for _ in range(n)]
    elif r < 0.85: a = random.sample(range(-50, 50), min(n, 100))
    else: a = [random.randint(-10**9, 10**9) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
