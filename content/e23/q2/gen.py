import json, random, string
random.seed(2302)
L = string.ascii_lowercase
def fmt(a, k): return f"{len(a)}\n{' '.join(a)}\n{k}"
tests = [fmt(list("abac"), 2), fmt(list("abac"), 1), fmt(list("abac"), 0), fmt(list("abac"), -3), fmt(list("abac"), 3), fmt(['a'], 1), fmt(['a'], 2), fmt(['a'], 0),
         fmt(['z'], 0), fmt(['z'], 1), fmt(list(L), 1), fmt(list(L), 2), fmt(list(L * 3), 3), fmt(list(L * 3), 4), fmt(['a'] * 1000, 1000), fmt(['a'] * 1000, 1001),
         fmt(['a'] * 1000, 1), fmt(['q'] * 500 + ['r'] * 500, 500), fmt(['q'] * 500 + ['r'] * 500, 501)]
while len(tests) < 205:
    n = random.choice([random.randint(1, 10), random.randint(5, 60), random.randint(50, 400)])
    if random.random() < 0.03: n = random.randint(900, 1000)
    alpha = L[:random.randint(1, 26)] if random.random() < 0.7 else random.sample(L, random.randint(1, 8))
    a = [random.choice(alpha) for _ in range(n)]
    cnt = [a.count(c) for c in L]
    r = random.random()
    if r < 0.15: k = random.randint(-5, 0)
    elif r < 0.7: k = random.choice(cnt) + random.choice([0, 0, 1, -1])
    else: k = random.randint(1, max(2, n // 3))
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
