import json, random
random.seed(170201)
def fmt(a, lo, hi): return f"{len(a)}\n{' '.join(map(str, a))}\n{lo} {hi}"
tests = [fmt([1, 3, 4, 5, 7, 9, 10], 3, 5), fmt([1, 3, 4, 5, 8, 9, 10], 4, 7), fmt([72], 72, 72), fmt([72], 72, 73), fmt([72], 71, 72), fmt([1, 2], 1, 2), fmt([1, 3], 1, 3),
  fmt([1, 2, 3], 1, 3), fmt([1, 2, 3], 0, 3), fmt([1, 2, 3], 1, 4), fmt([-3, -2, -1, 0, 1], -3, 1), fmt([-3, -2, -1, 0, 1], -2, 0), fmt([5, 6, 8], 5, 6), fmt([5, 6, 8], 6, 8),
  fmt([2, 4, 6, 8], 4, 4), fmt([2, 4, 6, 8], 5, 5), fmt([2, 4, 6, 8], 2, 8), fmt([10, 11, 12, 13], 11, 12)]
tests = list(dict.fromkeys(tests))
falses = 0
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 6, 10, 30, 100, 300])
    start = random.randint(-50, 50)
    a = [start]
    for _ in range(n - 1):
        a.append(a[-1] + (1 if random.random() < random.choice([0.5, 0.9, 1.0]) else random.randint(2, 4)))
    want_true = random.random() < 0.8
    i = random.randrange(n); j = random.randrange(i, n)
    lo, hi = a[i], a[j]
    if want_true:
        # make sure the run is contiguous: shrink it to the first gap
        k = i
        while k < j and a[k + 1] == a[k] + 1: k += 1
        hi = a[k]
    else:
        r = random.random()
        if r < 0.3: lo, hi = a[i], a[j] + random.randint(1, 2)
        elif r < 0.5: lo, hi = a[i] - random.randint(1, 2), a[j]
        elif r < 0.7: lo, hi = a[i], a[j]
        else:
            lo = a[i] + random.randint(0, 2); hi = lo + random.randint(0, 4)
    if lo > hi: continue
    t = fmt(a, lo, hi)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
