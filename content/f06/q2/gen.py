import json, random
random.seed(60201)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([2,3,4,7,11], 5), fmt([1,2,3,4], 2), fmt([5,6], 3), fmt([1], 1), fmt([2], 1), fmt([2], 2), fmt([1,2,3], 1), fmt([1,2,3], 100),
  fmt([1000000], 1), fmt([1000000], 1000000), fmt([2,3,4,7,11], 1), fmt([2,3,4,7,11], 2), fmt([2,3,4,7,11], 3), fmt([2,3,4,7,11], 4), fmt([2,3,4,7,11], 6)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 8, 15, 40, 100, 300])
    top = random.choice([n, n + 3, 2 * n, 5 * n, 1000, 100000])
    top = max(top, n)
    a = sorted(random.sample(range(1, top + 1), n))
    r = random.random()
    miss_total = a[-1] - n
    if r < 0.5 and miss_total > 0: k = random.randint(1, miss_total)
    elif r < 0.85: k = random.randint(1, 3 * n + 5)
    else: k = random.randint(1, 100000)
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
