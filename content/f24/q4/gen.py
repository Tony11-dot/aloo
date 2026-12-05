import json, random
random.seed(240401)
N = 6
def fmt(M): return '\n'.join(' '.join(map(str, r)) for r in M)
def sym(f):
    M = [[0] * N for _ in range(N)]
    for i in range(N):
        for j in range(i + 1, N): M[i][j] = M[j][i] = f(i, j)
    return M
paper = [[0, 3, 1, 0, 5, 1], [3, 0, 3, 1, 0, 1], [1, 3, 0, 3, 4, 4], [0, 1, 3, 0, 2, 0], [5, 0, 4, 2, 0, 1], [1, 1, 4, 0, 1, 0]]
tests = [fmt(paper), fmt(sym(lambda i, j: 0)), fmt(sym(lambda i, j: 4)), fmt(sym(lambda i, j: 9)), fmt(sym(lambda i, j: abs(i - j) - 1)), fmt(sym(lambda i, j: 1)), fmt(sym(lambda i, j: 2)),
  fmt(sym(lambda i, j: 0 if abs(i - j) == 1 else 5)), fmt(sym(lambda i, j: 0 if abs(i - j) == 1 else 3)), fmt(sym(lambda i, j: 0 if abs(i - j) <= 2 else 4))]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    if r < 0.6:
        p = list(range(N)); random.shuffle(p); pos = {c: i for i, c in enumerate(p)}
        slack = random.choice([0, 0, 1, 1, 2, 3])
        M = sym(lambda i, j: abs(pos[i] - pos[j]) - 1 + random.randint(0, slack))
        if random.random() < 0.35:
            i, j = random.sample(range(N), 2); v = max(0, M[i][j] - random.randint(1, 3)); M[i][j] = M[j][i] = v
    else:
        hi = random.choice([1, 2, 3, 4])
        M = sym(lambda i, j: random.randint(0, hi))
    t = fmt(M)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
