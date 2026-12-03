import json, random
random.seed(30301)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([10,30,5,2], 3), fmt([1,2,3,4,5,6,7,8,9], 4), fmt([5], 3), fmt([5], 1), fmt([3,1,2], 1), fmt([4,2], 2), fmt([2,4], 2), fmt([1,2], 2),
  fmt([2,1], 2), fmt([9,8,7,6,5,4,3,2,1], 3), fmt([1,2,3], 10), fmt([3,2,1], 10), fmt([6,12,18,24], 6), fmt([7,14,21,5], 7),
  fmt([100000,99999,99998,99997], 5), fmt([5,4,3,2,1], 5), fmt([1,2,3,4,5], 5), fmt([13,26,39,52,1], 13), fmt([2,3,4,5,6,7], 2),
  fmt([8,3,6,1,4,7,2,5], 3), fmt([1,2,3,4,5,6], 1000)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    n = random.choice([4, 5, 6, 8, 10, 15, 25, 40, 80, 200, 300]) if r < 0.9 else random.randint(250, 300)
    hi = random.choice([n + 3, 3 * n, 100, 1000, 100000])
    hi = max(hi, n)
    a = random.sample(range(1, hi + 1), n)
    k = random.choice([2, 3, 4, 5, 7, 10, 13, 20, 100, random.randint(2, 30), random.randint(2, 12), 1000])
    if r > 0.97: k = random.randint(1, 1000)
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
