import json, random
random.seed(70201)
N = 6
def fmt(m, x): return "\n".join(" ".join(map(str, r)) for r in m) + f"\n{x}"
def make(step, base):
    m = [[0] * N for _ in range(N)]
    for i in range(N):
        for j in range(N):
            up = m[i - 1][j] if i else base
            left = m[i][j - 1] if j else base
            m[i][j] = max(up, left) + random.randint(0, step)
    return m
tests = [fmt([[i + j for j in range(N)] for i in range(N)], x) for x in (5, 0, 100, 1, 10, 6, 11)]
tests += [fmt([[7] * N for _ in range(N)], x) for x in (7, 8, 6)]
tests += [fmt([[i * N + j for j in range(N)] for i in range(N)], x) for x in (0, 1, 18, 35, 36)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    m = make(random.choice([0, 1, 2, 5, 20]), random.choice([-50, 0, 3]))
    lo, hi = m[0][0], m[-1][-1]
    r = random.random()
    if r < 0.7: x = random.randint(lo + 1, hi + 1) if hi >= lo else lo + 1
    elif r < 0.9: x = random.choice(m[random.randrange(N)])
    else: x = random.choice([hi + 1, hi + 5, lo, lo - 1])
    t = fmt(m, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
