import json, random
random.seed(20401)
def fmt(g): return "\n".join(" ".join(r) for r in g)
def parse(s): return [r.split() for r in s.split("\n")]
base = ["R E E D E\nE D E E E\nE U E L D\nE E E E E\nE E E E E",
 "R R R R D\nE E E E D\nE E E E D\nE E E E D\nE E E E E",
 "R E E E E\nE E E E E\nE E E E E\nE E E E E\nE E E E E",
 "D E E E E\nD E E E E\nD E E E E\nD E E E E\nR R R R E",
 "R E E E E\nE E E E E\nE E E E E\nE E E E E\nE E E E R",
 "R E E E D\nE E E E E\nE E E E E\nE E E E E\nE E E E E",
 "R E E E E\nE E E E E\nE E E E E\nE E E E E\nE E E E D",
 "R R R R D\nU L L L D\nE E E E E\nE E E E E\nE E E E E",
 "D L E E E\nR D E E E\nE R E E E\nE E E E E\nE E E E E",
 "R D L D R\nD L U R D\nR D R L U\nU R D D L\nL U L U R",
 "R R R R R\nR R R R R\nR R R R R\nR R R R R\nR R R R R",
 "U U U U U\nU U U U U\nU U U U U\nU U U U U\nU U U U U",
 "D E E E E\nE E E E E\nE E E E E\nE E E E E\nE E E E E",
 "R E U E E\nE E E E E\nD E E E E\nE E E E E\nE E E E E",
 "R E E E D\nE E E E E\nE D E E E\nE E E E E\nE E E E E",
 "R E E E E\nE E E E E\nE E E E E\nE E E E E\nE E E E E"]
tests = []
for b in base:
    t = fmt(parse(b))
    if t not in tests: tests.append(t)
while len(tests) < 210:
    pe = random.choice([0.3, 0.45, 0.55, 0.65, 0.75, 0.85, 0.92])
    g = [[("E" if random.random() < pe else random.choice("RLUD")) for _ in range(5)] for _ in range(5)]
    if g[0][0] == "E": g[0][0] = random.choice("RLUD")
    t = fmt(g)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
