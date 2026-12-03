import json, random
random.seed(70502)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a, t): return f"{len(a)}\n{' '.join(map(str, a))}\n{t}"
def rot(a, k): return a[k:] + a[:k]
add(fmt([30, 40, 50, 10, 20], 10)); add(fmt([40, 50, 60, 10, 20, 30], 20)); add(fmt([40, 50, 60, 10, 20, 30], 25)); add(fmt([8], 8)); add(fmt([8], 9))
add(fmt([1, 2], 1)); add(fmt([2, 1], 1)); add(fmt([2, 1], 2)); add(fmt([2, 1], 3)); add(fmt([1, 2], 2)); add(fmt([3, 1, 2], 2)); add(fmt([2, 3, 1], 1)); add(fmt([-100000, 100000], -100000))
add(fmt([100000, -100000], 100000)); add(fmt([5, 6, 7, 1, 2, 3, 4], 4)); add(fmt([5, 6, 7, 1, 2, 3, 4], 5)); add(fmt([5, 6, 7, 1, 2, 3, 4], 0)); add(fmt([5, 6, 7, 1, 2, 3, 4], 8))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(2, 12), random.randint(12, 100), random.randint(100, 1000) if random.random() < 0.3 else 50])
    span = random.choice([n + 3, 3 * n, 100000])
    vals = sorted(random.sample(range(-min(span, 100000), min(span, 100000) + 1), n)) if 2 * min(span, 100000) + 1 >= n else sorted(random.sample(range(-100000, 100001), n))
    k = random.choice([0, random.randint(0, n - 1), random.randint(0, n - 1), n - 1, 1 % n])
    a = rot(vals, k)
    r = random.random()
    if r < 0.7:
        t = random.choice(a)
    else:
        pool = [vals[0] - 1, vals[-1] + 1, random.randint(-100000, 100000)]
        if n > 1:
            i = random.randrange(n - 1)
            if vals[i + 1] - vals[i] > 1: pool.append(vals[i] + 1)
        t = random.choice(pool)
        t = max(-100000, min(100000, t))
    add(fmt(a, t))

print(json.dumps(tests))
