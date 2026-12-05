import json, random
random.seed(250201)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([-3, 1, 4, -1, 5, 9, -2, -6]), fmt([1]), fmt([0]), fmt([5]), fmt([1, 1]), fmt([0, 0]), fmt([1, 0]), fmt([0, 1]), fmt([1, 2, 1]), fmt([1, 5, 1]), fmt([2, 1, 3]), fmt([0, 0, 0]), fmt([3, 0, 0]), fmt([0, 0, 3]),
  fmt([1, 2, 3, 0, 3, 2, 1]), fmt([1, 2, 3, 3, 2, 1]), fmt([5, -5, 0]), fmt([-1, -1, -1]), fmt([-4, 2, 2, 0]), fmt([2, 2, -4, 0, 0]),
  fmt([10 ** 9, 10 ** 9, 5, 10 ** 9, 10 ** 9]), fmt([10 ** 9, 10 ** 9, 10 ** 9, 5, 10 ** 9, 10 ** 9, 10 ** 9]), fmt([-10 ** 9, -10 ** 9, 7, -10 ** 9, -10 ** 9]), fmt([10 ** 9, 10 ** 9, 10 ** 9, 10 ** 9])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 80, 200, 500])
    hi = random.choice([1, 2, 5, 100, 10 ** 9])
    neg = random.random() < 0.6
    a = [random.randint(-hi if neg else 0, hi) for _ in range(n)]
    if random.random() < 0.6 and n >= 1:
        # plant a balance point
        i = random.randrange(n); left = sum(a[:i]); right = sum(a[i + 1:]); d = left - right
        if i + 1 < n: a[-1] += d
        elif i > 0: a[0] -= d
        a = [max(-2 * 10 ** 9 // max(n, 1), min(2 * 10 ** 9 // max(n, 1), v)) if abs(v) > 2 * 10 ** 9 else v for v in a]
        if any(abs(v) > 2 * 10 ** 9 for v in a): continue
    if any(abs(v) > 2147483647 for v in a): continue
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
