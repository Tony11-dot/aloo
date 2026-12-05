import json, random
random.seed(220401)
N = 8
def fmt(src, dest, g): return f"{src} {dest}\n" + '\n'.join(' '.join(map(str, r)) for r in g)
def graph(edges):
    g = [[0] * N for _ in range(N)]
    for a, b in edges: g[a][b] = g[b][a] = 1
    return g
paper = graph([(0, 1), (1, 2), (2, 3), (2, 4), (2, 5), (3, 4), (4, 5)])
complete = graph([(a, b) for a in range(N) for b in range(a + 1, N)])
line = graph([(i, i + 1) for i in range(N - 1)])
cycle = graph([(i, (i + 1) % N) for i in range(N)])
tests = [fmt(1, 5, paper), fmt(5, 1, paper), fmt(0, 5, paper), fmt(0, 7, paper), fmt(3, 4, paper), fmt(2, 3, paper), fmt(6, 7, paper), fmt(0, 6, paper),
  fmt(0, 1, complete), fmt(0, 7, complete), fmt(3, 5, complete), fmt(0, 7, line), fmt(7, 0, line), fmt(2, 4, line), fmt(0, 1, cycle), fmt(0, 4, cycle), fmt(0, 7, cycle), fmt(0, 3, graph([]))]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    p = random.choice([0.12, 0.2, 0.3, 0.4, 0.55, 0.75, 1.0])
    g = graph([(a, b) for a in range(N) for b in range(a + 1, N) if random.random() < p])
    s, d = random.sample(range(N), 2)
    t = fmt(s, d, g)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
