import json, random
random.seed(240301)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([3, -1, 0, 2, -3, 3]), fmt([1]), fmt([-1]), fmt([0]), fmt([1, -1]), fmt([-1, 1]), fmt([2, 2]), fmt([-2, -2]), fmt([2, -2, 2]), fmt([3, 3, 3]), fmt([-3, -3, -3]), fmt([1, 0, -1]),
  fmt([5, 4, 3, 2, 1]), fmt([-1, -2, -3, -4, -5]), fmt([0] * 7), fmt([7] * 7), fmt([-7] * 7), fmt([7, -7] * 4), fmt(list(range(-6, 7))[:6])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200, 500])
    mode = random.random()
    if mode < 0.5: a = [random.randint(-n, n) for _ in range(n)]
    elif mode < 0.7: a = [random.choice([-n, n, 0, 1 if n > 1 else 0]) for _ in range(n)]
    elif mode < 0.85: a = sorted(random.randint(-n, n) for _ in range(n)); random.shuffle(a) if random.random() < 0.5 else None
    else: a = [random.choice([-n, n]) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
