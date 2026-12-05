import json, random
random.seed(140201)
def num(v):
    return str(int(v)) if float(v).is_integer() else repr(float(v))
def fmt(a): return f"{len(a)}\n{' '.join(num(v) for v in a)}"
def seq(c, p, q, n, scale):
    # terms c * p^k * q^(n-k) * scale, ratio p/q, k = 0..n
    return [c * p ** k * q ** (n - k) * scale for k in range(n + 1)]
def drop(s, i): return s[:i] + s[i + 1:]
tests = [fmt(drop([1,2,4,8,16,32,64], 2)), fmt(drop([3,9,27], 1)), fmt(drop([1,2,4], 1)), fmt(drop([1,3,9,27,81], 2)), fmt(drop([64,32,16,8,4,2,1], 4)),
  fmt(drop([16,8,4,2,1,0.5,0.25], 3)), fmt(drop([1,10,100,1000,10000], 3)), fmt(drop([5,5,5,5], 2)), fmt(drop([2,2,2], 1)), fmt(drop([8,12,18,27], 1)),
  fmt(drop([8,12,18,27], 2)), fmt(drop([0.25,0.5,1,2,4], 1)), fmt(drop([0.25,0.5,1,2,4], 3)), fmt(drop([27,18,12,8], 2))]
tests = [fmt(drop([1,2,8,16,32,64], 0)[:0] or [1,2,8,16,32,64])] + tests
tests = list(dict.fromkeys(tests))
ratios = [(2,1),(3,1),(4,1),(5,1),(10,1),(1,2),(1,3),(1,4),(3,2),(5,2),(5,4),(3,4),(2,3),(1,1)]
while len(tests) < 210:
    p, q = random.choice(ratios)
    n = random.choice([2, 3, 4, 5, 6, 8, 10, 14, 20, 30, 40])
    c = random.randint(1, 9)
    scale = random.choice([1, 1, 0.5, 0.25])
    s = seq(c, p, q, n, scale)
    if max(s) > 1e12 or min(s) < 0.25 or (n == 2 and max(s) > 1e6): continue
    i = random.randint(1, n - 1)
    a = drop(s, i)
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
