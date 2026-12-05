import json, random
random.seed(105101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def first(g, c):
    n = len(g)
    for st in range(n):
        tank = 0; ok = True
        for k in range(n):
            i = (st + k) % n
            tank += g[i] - c[i]
            if tank < 0: ok = False; break
        if ok: return st
    return -1
def fmt(g, c): return f"{len(g)}\n{' '.join(map(str, g))}\n{len(c)}\n{' '.join(map(str, c))}"
add(fmt([5], [5])); add(fmt([4], [5])); add(fmt([0], [0])); add(fmt([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])); add(fmt([2, 3, 4], [3, 4, 3])); add(fmt([2, 0], [1, 1])); add(fmt([0, 2], [1, 1])); add(fmt([1, 1], [1, 1])); add(fmt([0, 0, 0], [0, 0, 0]))
add(fmt([100] * 1000, [100] * 1000)); add(fmt([0] * 999 + [100], [1] * 100 + [0] * 900))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 30), random.randint(30, 200), random.randint(200, 1000) if random.random() < 0.05 else 50])
    hi = random.choice([3, 10, 100])
    c = [random.randint(0, hi) for _ in range(n)]
    g = [random.randint(0, hi) for _ in range(n)]
    r = random.random()
    if r < 0.6:
        diff = sum(c) - sum(g)
        while diff > 0:
            i = random.randrange(n)
            if g[i] < hi: g[i] += 1; diff -= 1
            elif all(x == hi for x in g): break
    sh = random.randrange(n)
    g = g[sh:] + g[:sh]; c = c[sh:] + c[:sh]
    if first(g, c) == 0 and random.random() < 0.65: continue
    add(fmt(g, c))

print(json.dumps(tests))
