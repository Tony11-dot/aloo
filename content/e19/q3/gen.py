import json, random
random.seed(1903)
V = 10**4
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([5]), fmt([-5]), fmt([0]), fmt([-1, -1]), fmt([-8, -3, -6, -2]), fmt([-2, 1, -3, 4, -1, 2, 1, -5, 4]),
         fmt([5, -9, 6, -2, 3]), fmt([1, 2, 3, 4]), fmt([-5, -1, 10]), fmt([10, -1, -5]), fmt([V] * 1000),
         fmt([-V] * 1000), fmt([V, -V] * 400), fmt([-V, V] * 400), fmt([0] * 10), fmt([-1, 0, -1]), fmt([3, -1, 3]),
         fmt([3, -4, 3]), fmt([2, 3]), fmt([-3, 2, 3]), fmt([-V]), fmt([V]), fmt([-2, -1]), fmt([-1, -2]),
         fmt([1, -1, 1, -1, 1]), fmt([4, -1, -1, -1, 4]), fmt([4, -5, 4]), fmt([-V] * 999 + [-V + 1]),
         fmt([-7, -3, -9, -3, -8]), fmt([0, -3, 0]), fmt([6, -7, 2, 2, 2, -1]), fmt([1, 2, -100, 3, 1])]
for n in (1000, 1500, 2000, 2500):  # a few large random arrays
    tests.append(fmt([random.randint(-V, V) for _ in range(n)]))
while len(tests) < 200:
    r = random.random()
    if r < 0.25:
        n = random.randint(1, 30)
        a = [random.randint(-10, 10) for _ in range(n)]
    elif r < 0.45:  # all negative (sometimes with zeros)
        n = random.randint(1, 50)
        a = [random.randint(-V, -1) if random.random() < 0.99 else 0 for _ in range(n)]
    elif r < 0.65:  # mostly negative, a few positive islands
        n = random.randint(5, 200)
        a = [random.randint(-V, -1) if random.random() < 0.8 else random.randint(1, V) for _ in range(n)]
    elif r < 0.8:  # mostly positive with negative dips
        n = random.randint(5, 200)
        a = [random.randint(1, V) if random.random() < 0.7 else random.randint(-V, -1) for _ in range(n)]
    else:
        n = random.randint(1, 300)
        a = [random.randint(-V, V) for _ in range(n)]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
