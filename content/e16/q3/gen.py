import json, random
random.seed(1603)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([4, 9, 2, 9, 7]), fmt([5, 5, 5]), fmt([-3, -8, -3, -5]), fmt([42]), fmt([-42]), fmt([1, 2]), fmt([2, 1]),
         fmt([3, 3]), fmt([7, 7, 6]), fmt([6, 7, 7]), fmt([7, 6, 7]), fmt([9, 1, 2, 3]), fmt([1, 2, 3, 9]),
         fmt([5, 3, 1]), fmt([1, 3, 5]), fmt([-1, -2]), fmt([-2, -1]), fmt([-5, -5, -5, -5]), fmt([0, -1]),
         fmt([-1, 0]), fmt([0, 0, -7]), fmt([B, -B]), fmt([-B, B]), fmt([-B, -B, -B + 1]), fmt([B, B, B - 1, B]),
         fmt([B] * 300), fmt([B] * 299 + [-B]), fmt([-B] + [B] * 299), fmt(list(range(1, 2001))),
         fmt(list(range(2000, 0, -1))), fmt([-B + i for i in range(300)]), fmt([10, 10, 9, 9, 8, 8])]
while len(tests) < 200:
    r = random.random()
    if r < 0.5:
        n = random.randint(2, 15)
    elif r < 0.9:
        n = random.randint(15, 200)
    else:
        n = random.randint(200, 500)
    k = random.random()
    if k < 0.25:    # all negative
        a = [random.randint(-B, -1) if random.random() < 0.5 else random.randint(-30, -1) for _ in range(n)]
    elif k < 0.45:  # the maximum repeated several times
        a = [random.randint(-50, 50) for _ in range(n)]
        m = max(a) + random.randint(1, 5)
        for _ in range(random.randint(2, max(2, n // 3))):
            a[random.randrange(n)] = m
    elif k < 0.55:  # all equal, or two distinct values
        v = random.randint(-B, B)
        a = [v] * n
        if random.random() < 0.6:
            for _ in range(random.randint(1, n)):
                a[random.randrange(n)] = v - random.randint(1, 10) if v > -B + 10 else v + 1
    elif k < 0.75:  # small range: many duplicates
        a = [random.randint(-5, 5) for _ in range(n)]
    else:
        a = [random.randint(-B, B) for _ in range(n)]
    t = fmt(a)
    if t not in tests:
        tests.append(t)
for t in tests:
    a = list(map(int, t.split('\n')[1].split()))
    assert 1 <= len(a) <= 2000 and all(-B <= x <= B for x in a)
print(json.dumps(tests))
