import json, random
random.seed(102801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(r, c, g): return f"{r} {c}\n" + "\n".join(" ".join(map(str, g[i * c:(i + 1) * c])) for i in range(r))
for r, c, g in [(1, 2, [1, 2]),(2, 1, [2, 1]),(1, 3, [1, 0, 2]),(1, 3, [2, 0, 1]),(1, 3, [1, -1, 2]),(3, 3, [1,0,0,0,0,0,0,0,2]),(2, 2, [1,0,-1,2]),(2, 2, [1,0,0,2]),(2, 2, [0,1,2,0]),(2, 3, [1,0,0,0,0,2]),(2, 3, [1,0,0,2,0,0]),(3, 4, [1,0,0,0,0,0,0,0,0,0,2,-1]),(3, 4, [1,0,0,0,0,0,-1,0,0,0,0,2]),(4, 4, [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2]),(5, 4, [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2]),(4, 5, [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2]),(1, 1, [1]) if False else (1, 2, [2, 1]),(3, 3, [1,-1,0,0,0,0,0,0,2]),(3, 3, [0,0,0,0,1,0,0,0,2]),(3, 3, [2,0,0,0,1,0,0,0,0]),(3, 4, [0,0,0,0,0,1,2,0,0,0,0,0]),(2, 5, [1,0,0,0,0,0,0,0,0,2]),(2, 5, [1,0,0,0,2,0,0,0,0,0])]:
    add(fmt(r, c, g))
def dfs_count(rows, cols, g):
    g = g[:]; free = g.count(0); s = g.index(1)
    def walk(r, c, left):
        if not (0 <= r < rows and 0 <= c < cols): return 0
        v = g[r * cols + c]
        if v == -1: return 0
        if v == 2: return 1 if left == 0 else 0
        if v == 0: left -= 1
        g[r * cols + c] = -1
        t = walk(r + 1, c, left) + walk(r - 1, c, left) + walk(r, c + 1, left) + walk(r, c - 1, left)
        g[r * cols + c] = v
        return t
    return walk(s // cols, s % cols, free)
nonzero = 0
guard = 0
while len(tests) < 200 and guard < 100000:
    guard += 1
    rows = random.randint(1, 5); cols = random.randint(1, 5)
    if rows * cols < 2 or rows * cols > 20: continue
    po = random.choice([0, 0, 0.1, 0.2, 0.3])
    g = [-1 if random.random() < po else 0 for _ in range(rows * cols)]
    cells = random.sample(range(rows * cols), 2)
    g[cells[0]] = 1; g[cells[1]] = 2
    cnt = dfs_count(rows, cols, g)
    # keep a healthy share of grids that have at least one route
    if cnt == 0 and random.random() < 0.92: continue
    add(fmt(rows, cols, g))

print(json.dumps(tests))
