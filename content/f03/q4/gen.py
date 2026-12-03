import json, random
random.seed(30401)
def fmt(g, i, j): return "\n".join(" ".join(map(str, r)) for r in g) + f"\n{i} {j}"
def P(s): return [list(map(int, r.split())) for r in s.split("\n")]
ex = P("1 1 2 2 3\n2 3 1 3 1\n3 1 1 2 1\n2 1 1 3 3\n2 3 1 2 2")
tests = [fmt(ex, 3, 2), fmt(ex, 0, 0), fmt(ex, 4, 4), fmt(ex, 1, 4), fmt(ex, 2, 4), fmt(ex, 0, 2), fmt(ex, 0, 4),
         fmt([[1]*5 for _ in range(5)], 2, 2), fmt([[1]*5 for _ in range(5)], 0, 0), fmt([[7]*5 for _ in range(5)], 4, 4),
         fmt([[0]*5 for _ in range(5)], 2, 2), fmt([[-1]*5 for _ in range(5)], 1, 3),
         fmt([[1,2,1,2,1],[2,1,2,1,2],[1,2,1,2,1],[2,1,2,1,2],[1,2,1,2,1]], 2, 2),
         fmt([[1,1,1,1,1],[2,2,2,2,1],[1,1,1,2,1],[1,2,2,2,1],[1,1,1,1,1]], 0, 0),
         fmt([[1,1,1,1,1],[2,2,2,2,1],[1,1,1,2,1],[1,2,2,2,1],[1,1,1,1,1]], 4, 0),
         fmt([[1,1,1,1,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,1,1,1,1]], 2, 2),
         fmt([[5,5,5,5,5],[5,5,5,5,5],[5,5,3,5,5],[5,5,5,5,5],[5,5,5,5,5]], 2, 2),
         fmt([[5,5,5,5,5],[5,5,5,5,5],[5,5,3,5,5],[5,5,5,5,5],[5,5,5,5,5]], 0, 4)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    colors = random.choice([[1, 2], [1, 2, 3], [1, 2, 3, 4], [-1, 1, 5], [1, 1, 1, 2], [1, 2, 7], [0, 1, 2, 3, 4], [7, 9, 1]])
    g = [[random.choice(colors) for _ in range(5)] for _ in range(5)]
    i, j = random.randrange(5), random.randrange(5)
    t = fmt(g, i, j)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
