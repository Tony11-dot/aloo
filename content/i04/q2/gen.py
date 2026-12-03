import json, random
random.seed(70402)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
def ok(a):
    p = 1
    for x in a:
        if x: p *= abs(x)
    return p <= 10**9
for a in [[2, 3, 4, 5], [-1, 1, 0, -3, 3], [0, 4, 0], [1, 1], [2, 0], [0, 0], [0, 7], [-3, 4], [1, 2, 3], [5, 0, 2], [0, 1, 2, 3], [-1, -1, -1], [1, 0, 1, 0, 1],
          [10] * 9, [-10] * 9, [1] * 300, [-1] * 299, [0] + [1] * 299, [2] * 29, [1, -2, 3, -4, 5]]:
    assert ok(a)
    add(fmt(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 6), random.randint(2, 10), random.randint(10, 40), random.randint(40, 300)])
    r = random.random()
    zeros = 0 if r < 0.35 else 1 if r < 0.7 else random.randint(2, 3)
    if r < 0.5:
        pool = [-1, 1, 1, -1, 2, -2, 3]
    else:
        pool = [-5, -3, -2, -1, 1, 2, 3, 4, 5, 7, 10, 1, 1]
    a = []
    prod = 1
    for _ in range(n):
        x = random.choice(pool)
        if prod * abs(x) > 10**9:
            x = random.choice([-1, 1])
        prod *= abs(x)
        a.append(x)
    for _ in range(zeros):
        a[random.randrange(n)] = 0
    assert ok(a)
    add(fmt(a))

print(json.dumps(tests))
