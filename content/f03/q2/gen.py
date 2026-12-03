import json, random
random.seed(30201)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
def make(f, M, L, cap=6):
    up = [f] if f == M else [f] + sorted(random.sample(range(f + 1, M), random.randint(0, min(M - f - 1, cap)))) + [M]
    down = [] if L == M else sorted(random.sample(range(L + 1, M), random.randint(0, min(M - L - 1, cap))), reverse=True) + [L]
    return up + down
def length(a): return (max(a) - a[0]) + (max(a) - a[-1]) + 1
tests = [fmt([1,3,5,2], 3), fmt([3,4,5,3,2,1], 4), fmt([1,2,3,4], 2), fmt([1,5], 0), fmt([1,5], 4), fmt([5,1], 0), fmt([5,1], 4),
   fmt([5,1], 2), fmt([2,9,2], 0), fmt([2,9,2], 7), fmt([2,9,2], 14), fmt([2,9,2], 8), fmt([4,7,6], 3), fmt([4,7,6], 4), fmt([4,7,6], 5),
   fmt([-3,2,-5], 0), fmt([-3,2,-5], 5), fmt([-3,2,-5], 6), fmt([-3,2,-5], 12), fmt([0,1], 1), fmt([1,0], 1), fmt([1,3,2], 2),
   fmt([-1000000,1000000,-1000000], 2000000), fmt([-1000000,1000000,-1000000], 3999999), fmt([-1000000,1000000,-1000000], 4000000),
   fmt([10,20,30,40], 30), fmt([40,30,20,10], 30), fmt([1,2], 0), fmt([1,2], 1), fmt([7,3], 3)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    if r < 0.3: span = random.randint(0, 8)
    elif r < 0.7: span = random.randint(0, 100)
    else: span = random.randint(0, 900000)
    f = random.randint(-1000000, 1000000 - span - 5) if r >= 0.7 else random.randint(-50, 50)
    M = f + span + random.choice([0, 0, 1, 3])
    L = random.choice([M, M - 1, M - random.randint(0, span + 5), M - random.randint(0, 100)])
    L = min(M, L)
    cap = random.choice([2, 6, 40, 150])
    a = make(f, M, L, cap)
    if len(a) < 2: continue
    if max(abs(x) for x in a) > 1000000: continue
    n = length(a)
    k = random.choice([0, n - 1, max(a) - a[0], min(n - 1, max(a) - a[0] + 1), random.randint(0, n - 1), random.randint(0, n - 1)])
    k = max(0, min(n - 1, k))
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
