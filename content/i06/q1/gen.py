import json, random
random.seed(70601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(iv): return f"{len(iv)}\n" + "\n".join(f"{s} {e}" for s, e in iv)
for iv in [[(1, 4), (6, 9), (3, 5)], [(2, 3), (3, 7)], [(5, 5)], [(1, 10), (2, 3)], [(0, 0), (1, 1)], [(0, 1000)], [(0, 0), (0, 0)], [(1, 2), (3, 4), (5, 6)],
           [(5, 6), (3, 4), (1, 2)], [(1, 5), (2, 3), (4, 8)], [(1, 3), (2, 6), (8, 10), (15, 18)], [(10, 20), (1, 5), (5, 10)], [(1, 2), (2, 3), (3, 4), (4, 5)],
           [(0, 5), (1, 2), (3, 4)], [(4, 4), (4, 9), (4, 6)], [(1000, 1000), (999, 1000)], [(7, 8), (1, 2), (3, 4), (5, 6), (9, 10)]]:
    add(fmt(iv))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(2, 10), random.randint(10, 40), random.randint(40, 200)])
    if random.random() < 0.03: n = random.randint(500, 1000)
    span = random.choice([10, 30, 100, 1000, 1000])
    maxlen = random.choice([0, 2, 5, 20, 100])
    iv = []
    for _ in range(n):
        s = random.randint(0, span)
        e = min(1000, s + random.randint(0, maxlen))
        iv.append((s, e))
    if random.random() < 0.15: iv.sort()
    add(fmt(iv))

print(json.dumps(tests))
