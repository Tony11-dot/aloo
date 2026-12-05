import json, random
random.seed(130401)
N = 8; M = 100
def fmt(conf, sizes):
    m = [[0] * N for _ in range(N)]
    for a, b in conf: m[a][b] = m[b][a] = 1
    return "\n".join(" ".join(map(str, r)) for r in m) + "\n" + " ".join(map(str, sizes))
tests = [fmt([(0,1),(0,2),(1,2)], [40,30,20,10,40,30,20,10]), fmt([], [10]*8), fmt([], [100]*8), fmt([], [101,1,1,1,1,1,1,1]), fmt([], [1,1,1,1,1,1,1,101]),
  fmt([], [50]*8), fmt([], [51]*8), fmt([(i, j) for i in range(N) for j in range(i + 1, N)], [1]*8), fmt([(0,1)], [1]*8), fmt([(0,1),(2,3),(4,5),(6,7)], [10]*8),
  fmt([(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7)], [10]*8), fmt([(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(7,0)], [10]*8),
  fmt([(0,1),(1,2),(2,0)], [100,100,100,1,1,1,1,1]), fmt([], [60,50,40,30,20,10,25,45]), fmt([], [70,70,30,30,60,40,50,50]), fmt([], [100, 0, 0, 0, 0, 0, 0, 0]),
  fmt([], [34, 33, 33, 34, 33, 33, 50, 50]), fmt([(0,1)], [50,50,50,50,0,0,0,0])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    p = random.choice([0.0, 0.1, 0.2, 0.35, 0.5, 0.8])
    conf = [(i, j) for i in range(N) for j in range(i + 1, N) if random.random() < p]
    r = random.random()
    if r < 0.4: sizes = [random.randint(1, 60) for _ in range(N)]
    elif r < 0.7: sizes = [random.randint(10, 50) for _ in range(N)]
    elif r < 0.85: sizes = [random.choice([20, 30, 40, 50, 60, 70]) for _ in range(N)]
    else: sizes = [random.randint(1, 100) for _ in range(N)]
    if random.random() < 0.04: sizes[random.randrange(N)] = random.randint(M + 1, 150)
    t = fmt(conf, sizes)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
