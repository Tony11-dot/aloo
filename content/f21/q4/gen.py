import json, random
random.seed(210401)
M = 4
def fmt(g): return f"{len(g)}\n" + '\n'.join(' '.join(map(str, r)) for r in g)
def path(n):
    # a random Hamiltonian path of the n x M grid (random DFS with backtracking)
    while True:
        sr, sc = random.randrange(n), random.randrange(M)
        p = [(sr, sc)]; seen = {(sr, sc)}
        def go():
            if len(p) == n * M: return True
            r, c = p[-1]
            opts = [(r + a, c + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= r + a < n and 0 <= c + b < M and (r + a, c + b) not in seen]
            random.shuffle(opts)
            for q in opts:
                p.append(q); seen.add(q)
                if go(): return True
                p.pop(); seen.discard(q)
            return False
        if go(): return p
def board(n, keep):
    p = path(n); g = [[0] * M for _ in range(n)]
    for i, (r, c) in enumerate(p):
        if i == 0 or i == len(p) - 1 and random.random() < keep or random.random() < keep: g[r][c] = i + 1
    return g
paper = [[1, 0, 0, 4], [0, 0, 0, 0], [11, 16, 0, 0], [0, 0, 0, 0]]
tests = [fmt(paper), fmt([[1, 0, 0, 0]]), fmt([[1, 2, 3, 4]]), fmt([[4, 3, 2, 1]]), fmt([[2, 0, 0, 1]]), fmt([[1, 0, 0, 2]]), fmt([[1, 0, 0, 3]]),
  fmt([[1, 0, 0, 0], [0, 0, 0, 0]]), fmt([[1, 0, 0, 0], [0, 0, 0, 8]]), fmt([[0, 0, 0, 1], [0, 0, 0, 0]]), fmt([[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]),
  fmt([[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]), fmt([[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]),
  fmt([[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 16]]), fmt([[1, 2, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]),
  fmt([[1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 20]])]
tests = list(dict.fromkeys(tests))
while len(tests) < 205:
    n = random.choice([1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5])
    g = board(n, random.choice([0.1, 0.25, 0.4, 0.5, 0.7]))
    r = random.random()
    if r < 0.2:
        # break it: swap two numbers or change one
        cells = [(i, j) for i in range(n) for j in range(M) if g[i][j] > 1]
        if len(cells) >= 2:
            (a, b), (c, d) = random.sample(cells, 2); g[a][b], g[c][d] = g[c][d], g[a][b]
    elif r < 0.3:
        cells = [(i, j) for i in range(n) for j in range(M) if g[i][j] == 0]
        if cells:
            a, b = random.choice(cells); g[a][b] = random.randint(2, n * M)
            if sum(row.count(g[a][b]) for row in g) > 1: continue
    t = fmt(g)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
