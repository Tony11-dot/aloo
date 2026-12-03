import json, random
random.seed(10401)
def fmt(g): return "\n".join(" ".join(map(str, r)) for r in g)
def parse(s): return [list(map(int, r.split())) for r in s.split("\n")]
tests = [fmt(parse(x)) for x in [
 "1 1 1 1 2\n1 0 0 0 1\n1 0 0 0 1\n1 0 0 0 1\n3 1 2 1 1",
 "1 2 1 1 1\n0 0 0 3 1\n1 1 3 2 1\n1 1 0 0 0\n1 1 1 1 2",
 "1 2 1 1 1\n0 0 0 0 1\n1 1 3 0 1\n1 1 0 0 0\n1 1 1 1 2",
 "1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1",
 "3 3 3 3 3\n3 3 3 3 3\n3 3 3 3 3\n3 3 3 3 3\n3 3 3 3 3",
 "2 2 2 2 2\n2 2 2 2 2\n2 2 2 2 2\n2 2 2 2 2\n2 2 2 2 2",
 "1 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 0\n0 0 0 0 1",
 "1 1 0 0 0\n0 1 0 0 0\n0 1 1 0 0\n0 0 1 0 0\n0 0 1 1 1",
 "1 0 1 1 1\n1 0 1 0 1\n1 0 1 0 1\n1 0 1 0 1\n1 1 1 0 1",
 "1 3 3 3 3\n1 0 0 0 3\n1 0 2 0 3\n1 0 0 0 3\n1 1 1 1 1",
 "1 1 1 1 1\n1 3 3 3 1\n1 3 1 3 1\n1 3 3 3 1\n1 1 1 1 1",
 "2 1 1 1 1\n3 3 3 3 1\n1 1 1 1 1\n1 3 3 3 3\n1 1 1 1 3",
 "1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 0",
 "0 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1\n1 1 1 1 1"]]
while len(tests) < 210:
    r = random.random()
    wall = random.choice([0.1, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5])
    weights = random.choice([[1, 1, 1], [5, 2, 1], [1, 3, 3], [3, 1, 1], [1, 1, 5]])
    g = []
    for i in range(5):
        row = []
        for j in range(5):
            if random.random() < wall: row.append(0)
            else: row.append(random.choices([1, 2, 3], weights)[0])
        g.append(row)
    for (i, j) in [(0, 0), (4, 4)]:
        if g[i][j] == 0: g[i][j] = random.choice([1, 1, 2, 3])
    t = fmt(g)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
