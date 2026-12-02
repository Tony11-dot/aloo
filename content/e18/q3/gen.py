import json, random
random.seed(1803)
B = 10**9
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([1]), fmt([2]), fmt([-5]), fmt([0]), fmt([1, 1]), fmt([2, 2]), fmt([1, 2]), fmt([2, 1]),
         fmt([3, 4, -1, 1]), fmt([7, 8, 9]), fmt([2, 1, 5, 3, 4]), fmt([B]), fmt([-B, B]), fmt([1, B]),
         fmt(list(range(2, 12))), fmt(list(range(10, 0, -1))), fmt([1, 1, 1, 2, 2, 3]), fmt([0, 0, 0]),
         fmt([2, 3, 4, 1]), fmt([2, 3, 4, 5, 1]), fmt([-1, -2, -3]), fmt([3, 1, 2]), fmt([1, 3]),
         fmt([2, 3]), fmt([4, 3, 2, 1, 0]), fmt([5, 5, 5, 5, 5]), fmt([1, 2, 3, 4, 6]),
         fmt([6, 5, 4, 3, 2, 1, 7, 8, 9, 10]), fmt([-B] * 7), fmt([B] * 7 + [1]),
         fmt(list(range(1, 2001))), fmt(list(range(2000, 0, -1))), fmt(list(range(2, 2002))),
         fmt([1, 1] + list(range(3, 1000)))]
while len(tests) < 200:
    r = random.random()
    if r < 0.2:  # a shuffled permutation of 1..n: answer n + 1
        n = random.randint(1, 300)
        a = list(range(1, n + 1))
    elif r < 0.55:  # a permutation with a few values replaced by noise
        n = random.randint(2, 250)
        a = list(range(1, n + 1))
        for _ in range(random.randint(1, max(1, n // 10))):
            a[random.randrange(n)] = random.choice([0, -random.randint(1, 50), n + random.randint(1, 50),
                                                    random.randint(1, n), random.randint(-B, B)])
    elif r < 0.8:  # small values with duplicates
        n = random.randint(1, 60)
        a = [random.randint(-3, n + 3) for _ in range(n)]
    elif r < 0.94:  # huge values: the answer is usually small
        n = random.randint(1, 60)
        a = [random.randint(-B, B) for _ in range(n)] + list(range(1, random.randint(1, 10)))
    else:  # large
        n = random.randint(500, 1500)
        a = list(range(1, n + 1))
        for _ in range(random.randint(0, 3)):
            a[random.randrange(n)] = random.choice([-1, 0, n + 1, random.randint(1, n)])
    random.shuffle(a)
    t = fmt(a)
    if t not in tests:
        tests.append(t)
print(json.dumps(tests))
