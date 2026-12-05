import json, random
random.seed(150301)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([1, 10, 8], 10), fmt([2, 35, 8, 10, 2, 15, 5, 3], 10), fmt([1], 2), fmt([5], 5), fmt([5], 6), fmt([1, 1, 1, 1], 2),
  fmt([3, 3, 3], 10), fmt([10, 20, 30], 5), fmt([9, 8, 7, 6, 5, 4, 3, 2, 1], 10), fmt([1, 2, 3, 4, 5], 5), fmt([4999, 1, 4999, 2], 5000),
  fmt([1, 2, 3], 1), fmt([7, 7, 2, 2, 9, 9, 1], 9), fmt([1000, 1, 1000], 1001), fmt([2, 4, 6, 8], 100)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 8, 12, 30, 100, 300])
    k = random.choice([1, 2, 3, 5, 10, 20, 50, 200, 1000, 3000])
    hi = random.choice([k, k + 3, 2 * k, 5, 10, 3000])
    a = [random.randint(1, max(1, hi)) for _ in range(n)]
    if random.random() < 0.1: a = sorted(a)
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
