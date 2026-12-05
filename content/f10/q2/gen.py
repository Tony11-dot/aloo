import json, random
random.seed(100201)
def b2(v):
    c = 0
    while v % 2 == 0: v //= 2; c += 1
    return c
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def mk(vals): return sorted(set(vals), key=lambda v: (b2(v), v))
tests = [fmt([1,5,2,10,8], 10), fmt([8,24,72], 72), fmt([], 72), fmt([8,24,72], 24), fmt([8,24,72], 8), fmt([8,24,72], 40), fmt([8,24,72], 1),
  fmt([7], 7), fmt([7], 8), fmt([8], 8), fmt([8], 16), fmt([3, 5], 5), fmt([3, 5], 3), fmt([3, 5], 4), fmt([1, 2], 2), fmt([1, 2], 1), fmt([1, 2], 4),
  fmt(mk([1,3,5,7,9,2,6,10,14,4,12,20,28,8,24]), 12), fmt(mk([1,3,5,7,9,2,6,10,14,4,12,20,28,8,24]), 14), fmt(mk([1,3,5,7,9,2,6,10,14,4,12,20,28,8,24]), 16),
  fmt(mk([2**19, 3 * 2**18, 1, 999999]), 3 * 2**18), fmt(mk([2**19, 3 * 2**18, 1, 999999]), 2**19), fmt(mk([2**19, 3 * 2**18, 1, 999999]), 999999)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 8, 12, 20, 40, 100, 250])
    mode = random.random()
    top = random.choice([20, 100, 1000, 100000, 1000000])
    if mode < 0.5: vals = [random.randint(1, top) for _ in range(n)]
    else: vals = [random.randint(1, top // 2 + 1) * 2 ** random.randint(0, 8) for _ in range(n)]
    vals = [v for v in vals if v <= 1000000]
    a = mk(vals)
    if not a: continue
    k = random.random()
    if k < 0.86: x = random.choice(a)
    elif k < 0.93: x = random.randint(1, top)
    else:
        # a missing value with the same boost as an existing element
        v = random.choice(a); x = v + 2 ** (b2(v) + 1) if v + 2 ** (b2(v) + 1) <= 1000000 else v + 0
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
