import json, random
random.seed(2103)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1, 2, 3]), fmt([3, 1, 4]), fmt([5]), fmt([-5]), fmt([0]), fmt([0, 0]), fmt([7, 7]), fmt([1, 1, 1, 1]), fmt([-1, -2, -3]),
         fmt([3, 2, 1]), fmt([1000000] * 4), fmt([-1000000] * 4), fmt([1000000, -1000000, 1000000]), fmt([-1000000, 1000000, -1000000]),
         fmt([2, 4, 2]), fmt([10, 0, 10, 0, 10]), fmt([1, 5, 1]), fmt([5, 1, 5]), fmt([0, 0, 9, 0, 0]), fmt([9, 0, 0, 0, 9])]
while len(tests) < 205:
    n = random.choice([random.randint(1, 6), random.randint(2, 30), random.randint(20, 300)])
    r = random.random()
    m = random.choice([3, 10, 1000000])
    if r < 0.3: a = [random.randint(-m, m) for _ in range(n)]
    elif r < 0.6: a = [random.randint(0, m) for _ in range(n)]
    elif r < 0.8: a = [random.choice([-m, 0, m]) for _ in range(n)]
    else:
        a = [random.randint(-2, 2) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
