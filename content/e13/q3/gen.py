import json, random
random.seed(1303)
M = 10**6
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
def brute(a):
    c = 0
    for i in range(len(a)):
        s = 0
        for j in range(i, len(a)):
            s += a[j]
            c += s == 0
    return c
tests = [fmt([2, -2, 3, 0, -3]), fmt([0, 0, 0]), fmt([1, 2, 3]), fmt([0]), fmt([5]), fmt([-5]), fmt([1, -1]),
         fmt([3, 4, -7, 1, 2, -6, 4]), fmt([1, -1, 1, -1, 1, -1]), fmt([4, -4, 4, -4]), fmt([1, 2, -3]),
         fmt([0, 1]), fmt([1, 0]), fmt([1, 0, -1]), fmt([M, -M]), fmt([M, M, -M, -M]), fmt([-M, M, M, -M]),
         fmt([M] * 2000), fmt([-M] * 1000 + [M] * 1000), fmt([M, -M] * 1000), fmt([0] * 2000), fmt([0] * 1999 + [7]),
         fmt([7] + [0] * 1999), fmt([1, 2, 3, -6, 6, -3, -2, -1]), fmt([10, -3, -7, 5, 5, -10]),
         fmt([1] * 20 + [-1] * 20), fmt([2, -1, -1, 2, -1, -1, 2, -1, -1])]
while len(tests) < 200:
    r = random.random()
    if r < 0.4:  # tiny values: many zero sums
        n = random.randint(2, 40); v = random.choice([1, 2, 3]); a = [random.randint(-v, v) for _ in range(n)]
    elif r < 0.6:  # planted zero-sum blocks
        n = random.randint(3, 120)
        a = []
        while len(a) < n:
            block = [random.randint(-50, 50) for _ in range(random.randint(1, 5))]
            a += block + ([-sum(block)] if abs(sum(block)) <= M else [])
        a = a[:n]
    elif r < 0.75:  # medium sizes, small values
        n = random.randint(100, 400); a = [random.randint(-2, 2) for _ in range(n)]
    elif r < 0.85:  # large magnitudes that cancel out
        n = random.randint(2, 120)
        a = [random.choice([M, -M, M // 2, -(M // 2)]) for _ in range(n)]
    elif r < 0.95:  # random values in the full range: few or no zero sums
        n = random.randint(1, 150); a = [random.randint(-M, M) for _ in range(n)]
    else:
        n = random.randint(1000, 2000); a = [random.randint(-1, 1) for _ in range(n)]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
for t in tests:
    a = list(map(int, t.split('\n')[1].split()))
    assert 1 <= len(a) <= 2000 and all(-M <= x <= M for x in a)
print(json.dumps(tests))
