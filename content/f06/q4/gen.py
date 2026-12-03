import json, random
random.seed(60401)
def fmt(a, t): return f"{len(a)}\n{' '.join(map(str, a))}\n{t}"
tests = [fmt([1,2,3,4,5], 5), fmt([2,2,2], 4), fmt([3,1], 0), fmt([5], 5), fmt([5], 4), fmt([5], 0), fmt([1,1,1,1], 2), fmt([1,1,1,1], 4), fmt([1,1,1,1], 0),
  fmt([20]*12, 60), fmt([20]*12, 240), fmt([1]*12, 6), fmt([1,2,4,8], 7), fmt([1,2,4,8], 16), fmt([7,7,7], 7)]
tests = list(dict.fromkeys(tests))
def sums(a):
    s = {0}
    for v in a: s |= {x + v for x in s}
    return sorted(s)
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 12])
    hi = random.choice([3, 6, 10, 20])
    a = [random.randint(1, hi) for _ in range(n)]
    r = random.random()
    t = random.choice(sums(a)) if r < 0.85 else random.randint(0, 300)
    t = min(t, 300)
    s = fmt(a, t)
    if s not in tests: tests.append(s)
print(json.dumps(tests))
