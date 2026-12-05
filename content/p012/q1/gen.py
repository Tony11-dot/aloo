import json, random
random.seed(101201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(g, s): return arr(g) + "\n" + arr(s)
for g, s in [([1],[1]),([2],[1]),([1],[5]),([1,2,3],[1,1]),([1,2],[1,2,3]),([3,2,1],[1,2,3]),([10,9,8,7],[5,6,7,8]),([1,1,1],[1]),([5],[1,2,3,4,5]),([1,2,3],[3]),([2,2,2],[2,2,2]),([3,3],[2,2]),([1000],[1000]),([1000]*3,[999]*5),([7,5,9],[8]),([1,5,2],[5,1,2,1])]:
    add(fmt(g, s))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 30), random.randint(30, 200), random.randint(200, 1000) if random.random() < 0.05 else 80])
    m = random.choice([random.randint(1, 6), random.randint(3, 30), random.randint(30, 200), n, n + random.randint(0, 5)])
    m = max(1, min(1000, m))
    hi = random.choice([5, 20, 1000])
    g = [random.randint(1, hi) for _ in range(n)]
    s = [random.randint(1, hi) for _ in range(m)]
    add(fmt(g, s))

print(json.dumps(tests))
