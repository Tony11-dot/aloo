import json, random
random.seed(1203)
BIG = 10**9
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([1, 2, 3, 4, 5], 2), fmt([7, -3, 0, 12], 6), fmt([4, 8, 15, 16, 23, 42], 0),
         fmt([42], 0), fmt([42], 5), fmt([-7], BIG), fmt([1, 2], 1), fmt([1, 2], 2), fmt([1, 2], 3),
         fmt([1, 2, 3], 1), fmt([1, 2, 3], 2), fmt([1, 2, 3], 3), fmt([1, 2, 3], 4), fmt([1, 2, 3], 5),
         fmt([1, 2, 3, 4, 5, 6, 7], BIG), fmt([1, 2, 3, 4, 5, 6, 7], BIG - 1), fmt([1, 2, 3, 4, 5, 6, 7], 13),
         fmt([5, 5, 5, 5], 3), fmt([BIG, -BIG, 0, BIG, -BIG], 4), fmt([-1, -2, -3, -4, -5, -6], 1),
         fmt([-1, -2, -3, -4, -5, -6], 5), fmt([0, 0, 1, 0, 0], 2), fmt([9, 8, 7, 6, 5, 4, 3, 2, 1, 0], 9),
         fmt([9, 8, 7, 6, 5, 4, 3, 2, 1, 0], 10), fmt([9, 8, 7, 6, 5, 4, 3, 2, 1, 0], 11),
         fmt(list(range(1, 2001)), 1), fmt(list(range(1, 2001)), 1999), fmt(list(range(2000, 0, -1)), 1000),
         fmt(list(range(1, 2001)), BIG - 1), fmt([random.randint(-BIG, BIG) for _ in range(2000)], 777777777)]
while len(tests) < 200:
    r = random.random()
    if r < 0.45:
        n = random.randint(2, 12)
    elif r < 0.8:
        n = random.randint(12, 60)
    elif r < 0.95:
        n = random.randint(60, 300)
    else:
        n = random.randint(300, 1200)
    vr = random.choice([9, 100, BIG])
    a = [random.randint(-vr, vr) for _ in range(n)]
    kr = random.random()
    if kr < 0.5:
        k = random.randint(1, n - 1)
    elif kr < 0.75:
        k = random.randint(n + 1, 3 * n)
    elif kr < 0.95:
        k = random.randint(3 * n, BIG)
    else:
        k = random.choice([0, n, 2 * n])
    t = fmt(a, k)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
