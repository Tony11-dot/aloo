import json, random
random.seed(80401)
N = 7
def fmt(m): return "\n".join(" ".join(map(str, r)) for r in m)
empty = [[0] * N for _ in range(N)]
def with_cells(cells):
    m = [r[:] for r in empty]
    for i, j in cells: m[i][j] = 1
    return m
tests = [fmt(empty), fmt(with_cells([(0, 0)])), fmt(with_cells([(0, j) for j in range(N)])), fmt(with_cells([(3, 3)])), fmt(with_cells([(0, 0), (6, 6)])),
  fmt(with_cells([(i, i) for i in range(N)])), fmt(with_cells([(i, N - 1 - i) for i in range(N)])), fmt([[1] * N for _ in range(N)]),
  fmt(with_cells([(i, j) for i in range(N) for j in range(N) if (i + j) % 2 == 0])), fmt(with_cells([(0, 1), (1, 3), (2, 5)])), fmt(with_cells([(3, j) for j in range(N) if j != 3]))]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    p = random.choice([0.02, 0.05, 0.08, 0.12, 0.15, 0.2, 0.3])
    m = [[1 if random.random() < p else 0 for _ in range(N)] for _ in range(N)]
    t = fmt(m)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
