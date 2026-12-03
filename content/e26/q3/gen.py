import json, random
random.seed(2603)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1, 2, 6]), fmt([1, 4]), fmt([5]), fmt([-5]), fmt([2, 2, 2]), fmt([1, 2]), fmt([2, 1]), fmt([0, 0, 0, 1]), fmt([-1, 1]), fmt([1, 1, 4]), fmt([1, 2, 3, 4]),
         fmt([4, 3, 2, 1]), fmt([-3, -1, -2]), fmt([100000, -100000]), fmt([100000] * 1000), fmt([-100000] * 999 + [100000]), fmt([1] * 500 + [2] * 500), fmt([3, 0, 6, 3]), fmt([0, 3]), fmt([1, 0, 0])]
while len(tests) < 205:
    n = random.choice([random.randint(1, 6), random.randint(2, 30), random.randint(20, 300)])
    r = random.random()
    if r < 0.4: a = [random.randint(-5, 5) for _ in range(n)]
    elif r < 0.7: a = [random.randint(0, 20) for _ in range(n)]
    else: a = [random.randint(-100000, 100000) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
