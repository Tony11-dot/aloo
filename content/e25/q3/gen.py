import json, random
random.seed(2503)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1, 5, 2, 3]), fmt([-4, -7, -1]), fmt([9]), fmt([-9]), fmt([0]), fmt([1, 2]), fmt([2, 1]), fmt([-1, -2]), fmt([-2, -1]), fmt([5, 5, 5]), fmt([-3, -3, -3]),
         fmt([1, 2, 3, 4, 5]), fmt([5, 4, 3, 2, 1]), fmt([-1, -2, -3, -4, -5]), fmt([-5, -4, -3, -2, -1]), fmt([0, -1, 0]), fmt([-1, 5, -1]), fmt([5, -1, 5]),
         fmt([1000000000, -1000000000, -1000000000, 1000000000]), fmt([-1000000000] * 5), fmt([3, 1, 4, 1, 5, 9, 2, 6])]
while len(tests) < 205:
    n = random.choice([random.randint(1, 8), random.randint(3, 30), random.randint(20, 300)])
    r = random.random()
    if r < 0.4: a = [random.randint(-9, 9) for _ in range(n)]
    elif r < 0.6: a = [random.randint(-9, -1) for _ in range(n)]
    elif r < 0.8: a = [random.randint(0, 9) for _ in range(n)]
    else: a = [random.randint(-10**9, 10**9) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
