import json, random
random.seed(2303)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([16, 17, 4, 3, 5, 2]), fmt([1, 2, 3, 4, 5]), fmt([9, 7, 7, 3, 3, 1]), fmt([42]), fmt([-42]), fmt([0]),
         fmt([5, 5, 5, 5, 5]), fmt([-5, -5, -5]), fmt(list(range(100, 0, -1))), fmt(list(range(-1, -101, -1))),
         fmt([-1, -3, -3, -5, -8, -9]), fmt([B, -B]), fmt([-B, B]), fmt([-B] * 50), fmt([B] * 50),
         fmt([B, B - 1, B - 1, B - 2]), fmt([3, 1, 2]), fmt([1, 3, 2]), fmt([2, 3, 1]), fmt([-7, -2, -9, -4]),
         fmt([0, -1, 0, -1, 0]), fmt([10, 9, 8, 9, 7, 6, 7, 5]), fmt(list(range(1000, 0, -1)))]
while len(tests) < 200:
    r = random.random()
    n = random.choice([random.randint(1, 10), random.randint(5, 60), random.randint(5, 60), random.randint(50, 150), random.randint(150, 300)])
    if r < 0.25:   # random values
        a = [random.randint(-B, B) for _ in range(n)]
    elif r < 0.5:  # mostly decreasing: many leaders, with occasional bumps and ties
        a, v = [], random.randint(-B // 2, B)
        for _ in range(n):
            a.append(v)
            v -= random.choice([0, 0, 1, 2, random.randint(1, 1000), -random.randint(1, 50)])
            v = max(-B, min(B, v))
    elif r < 0.7:  # all negative
        a = [random.randint(-B, -1) for _ in range(n)]
        if random.random() < 0.5:
            a.sort(reverse=True)
            for _ in range(n // 5):
                i = random.randrange(n); a[i] = a[random.randrange(n)]
    else:          # small range: many ties
        m = random.randint(1, 10)
        a = [random.randint(-m, m) for _ in range(n)]
        if random.random() < 0.5:
            a.sort(reverse=True)
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
