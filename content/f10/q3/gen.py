import json, random
random.seed(100301)
N = 4
def fmt(m, x): return "\n".join(" ".join(map(str, r)) for r in m) + f"\n{x}"
def squares(m):
    out = []
    for s in range(1, N + 1):
        for i in range(N - s + 1):
            for j in range(N - s + 1):
                out.append(sum(m[a][b] for a in range(i, i + s) for b in range(j, j + s)))
    return out
tests = [fmt([[1,-3,3,4],[4,0,4,0],[-1,0,-1,-2],[0,0,4,0]], 1), fmt([[0]*4]*4, 0), fmt([[0]*4]*4, 1), fmt([[1]*4]*4, 1), fmt([[1]*4]*4, 4),
  fmt([[1]*4]*4, 9), fmt([[1]*4]*4, 16), fmt([[1]*4]*4, 17), fmt([[-1]*4]*4, -4), fmt([[5,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,5]], 5),
  fmt([[5,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,5]], 10), fmt([[2,-2,2,-2],[-2,2,-2,2],[2,-2,2,-2],[-2,2,-2,2]], 0),
  fmt([[2,-2,2,-2],[-2,2,-2,2],[2,-2,2,-2],[-2,2,-2,2]], 2), fmt([[1000000]*4]*4, 16000000), fmt([[1000000]*4]*4, 4000000),
  fmt([[-1000000]*4]*4, -9000000), fmt([[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]], 136), fmt([[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]], 34)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    lo, hi = random.choice([(-1, 1), (-2, 3), (-5, 5), (0, 2), (-9, 9), (0, 1), (-100, 100), (-1000000, 1000000)])
    m = [[random.randint(lo, hi) for _ in range(N)] for _ in range(N)]
    if random.random() < 0.15:
        for r in m:
            for j in range(N):
                if random.random() < 0.5: r[j] = 0
    k = random.random()
    sq = squares(m)
    if k < 0.9: x = random.choice(sq)
    elif k < 0.95: x = random.randint(lo * 4, hi * 4)
    else: x = max(sq) + 1
    t = fmt(m, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
