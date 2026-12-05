import json, random
random.seed(190401)
def fmt(a, b, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{len(b)}\n{' '.join(map(str, b))}\n{k}"
tests = [fmt([1, 8, 9, 12], [5, 7, 11, 20, 22], 2), fmt([-10, 8, 8], [-2, 0, 5, 5, 5], 3), fmt([8, 10], [1], 4), fmt([1], [1], 1), fmt([1], [2], 1), fmt([2], [1], 2), fmt([1], [1], 5),
  fmt([1, 2, 3], [4, 5, 6], 1), fmt([4, 5, 6], [1, 2, 3], 1), fmt([1, 3, 5], [2, 4, 6], 3), fmt([1, 1, 1], [1, 1, 1], 2), fmt([1, 2, 3, 4, 5, 6, 7], [10], 7), fmt([10], [1, 2, 3, 4, 5, 6, 7], 7)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 1, 2, 3, 4, 6, 10, 30, 100, 150])
    m = random.choice([1, 1, 2, 3, 5, 8, 20, 60, 100, 150])
    span = random.choice([3, 20, 1000])
    a = sorted(random.randint(-span, span) for _ in range(n))
    b = sorted(random.randint(-span, span) for _ in range(m))
    k = random.choice([1, 2, 3, 4, 5, 7, 10, n + m, n + m + 3, random.randint(1, n + m)])
    t = fmt(a, b, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
