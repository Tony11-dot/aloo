import json, random
random.seed(120401)
N = 4
def fmt(m): return "\n".join(" ".join(map(str, r)) for r in m)
tests = [fmt([[0,1,1,-1],[0,0,2,0],[0,0,3,4],[-1,0,3,3]]), fmt([[0,1,2],[2,2,-1],[1,-1,3]] if False else [[0,1,2,0],[2,2,-1,0],[1,-1,3,0],[0,0,0,0]]),
  fmt([[0]*4]*4), fmt([[0,1,0,0],[0]*4,[0]*4,[0]*4]), fmt([[0,-1,0,0],[-1,0,0,0],[0]*4,[0]*4]), fmt([[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,4]]),
  fmt([[0,1,0,0],[0,2,0,0],[0,3,0,0],[0,4,0,0]]), fmt([[0,4,0,0],[0,3,0,0],[0,2,0,0],[0,1,0,0]]), fmt([[0,1,2,3],[0,0,0,4],[0]*4,[0]*4]),
  fmt([[0,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]]), fmt([[0,2,2,2],[2,2,2,2],[1,1,1,1],[0,0,0,0]]), fmt([[0,1,-1,0],[-1,-1,-1,0],[0,0,0,0],[0,0,0,2]])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    pw = random.choice([0.1, 0.2, 0.3])
    nn = random.choice([0, 1, 2, 3, 4, 5, 6, 7])
    m = [[0] * N for _ in range(N)]
    cells = [(i, j) for i in range(N) for j in range(N) if (i, j) != (0, 0)]
    random.shuffle(cells)
    for (i, j) in cells:
        if random.random() < pw: m[i][j] = -1
    free = [c for c in cells if m[c[0]][c[1]] == 0]
    top = random.choice([1, 2, 3, 4, 4])
    for c in random.sample(free, min(nn, len(free))):
        m[c[0]][c[1]] = random.randint(1, top)
    t = fmt(m)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
