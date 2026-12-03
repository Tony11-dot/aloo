import json, random
random.seed(70302)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
for a in [[-4, -1, 0, 3], [1], [-1], [0], [-3, -2, -1], [1, 2, 3], [-5, 5], [-2, -2, 2, 2], [-10000, 10000], [-10000, -10000, 10000], [0, 0, 0], [-7, -3, 1, 2, 9],
          [-6, -5, 4, 5], [-1, 0, 1], [-9, 8], [-8, 9], [2, 2, 2]]:
    add(fmt(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(2, 12), random.randint(13, 100), random.randint(100, 300)])
    lo = random.choice([-10000, -100, -10, 0, -10000]); hi = random.choice([10000, 100, 10, 0, 10000])
    if lo > hi: lo, hi = hi, lo
    r = random.random()
    if r < 0.2:
        a = sorted(random.randint(-10, 10) for _ in range(n))
    else:
        a = sorted(random.randint(lo, hi) for _ in range(n))
    add(fmt(a))

print(json.dumps(tests))
