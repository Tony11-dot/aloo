import json, random
random.seed(180201)
def f(v): return f"{v / 10:.1f}"
def fmt(tenths, k, x): return f"{len(tenths)}\n{' '.join(f(v) for v in tenths)}\n{k} {f(x)}"
def valid(a, x): 
    d = [abs(v - x) for v in a]
    return len(set(d)) == len(d) and a == sorted(set(a))
tests = [fmt([10, 20, 31, 42, 100], 2, 35), fmt([-100, -82, -61, -43, -20], 3, -50), fmt([10, 20, 30, 42, 53], 2, 30), fmt([10, 20, 30, 40, 50, 65, 77], 1, 42),
  fmt([50], 1, 50), fmt([50], 1, 0), fmt([10, 20], 1, 14), fmt([10, 20], 2, 14), fmt([10, 20], 1, 16), fmt([10, 20, 30], 3, 100), fmt([10, 20, 30], 2, -100), fmt([-5, 7], 2, 0)]
tests = [t for t in dict.fromkeys(tests)]
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 12, 30, 100, 300])
    k = random.choice([1, 1, 2, 3, 5, n, max(1, n // 2), random.randint(1, n)])
    k = min(k, n)
    span = random.choice([5, 20, 100, 1000])
    ds = random.sample(range(0, 2 * span + 2 * n), min(n, 2 * span + 2 * n))
    x = random.randint(-span, span)
    a = sorted(set(x + (d if random.random() < 0.5 else -d) for d in ds))
    if len(a) != n or not valid(a, x): continue
    t = fmt(a, k, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
