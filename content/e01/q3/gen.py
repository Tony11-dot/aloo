import json, random
random.seed(303)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
M = 10**6
tests = [fmt([1,2,3,4,5,6], 2), fmt([5,5,5,5], 3), fmt([-3,7,-1,0,2], 5), fmt([42], 1), fmt([-1], 1),
         fmt([M]*2000, 1000), fmt([-M]*2000, 7), fmt([M, -M]*1000, 2), fmt([M, -M]*1000, 3),
         fmt([M]*1999 + [-M], 1), fmt([1, 2], 1), fmt([2, 1], 2), fmt([0]*10, 4)]
while len(tests) < 200:
    r = random.random()
    if r < 0.35:
        n = random.randint(1, 30); a = [random.randint(-20, 20) for _ in range(n)]
    elif r < 0.6:
        n = random.randint(1, 300); a = [random.randint(-M, M) for _ in range(n)]
    elif r < 0.75:  # large magnitudes: window_sum * n overflows 32-bit
        n = random.randint(300, 900); a = [random.choice([M, M - 1, -M, 999_983]) for _ in range(n)]
    elif r < 0.9:  # averages with fractions: ties matter
        n = random.randint(2, 60); a = [random.randint(0, 3) for _ in range(n)]
    else:
        n = random.randint(1, 800); a = [random.randint(-M, M) for _ in range(n)]
    k = random.choice([1, n, random.randint(1, n), random.randint(1, max(1, n // 3))])
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
