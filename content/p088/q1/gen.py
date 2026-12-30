import json, random
random.seed(108801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(iv):
    return str(len(iv)) + "\n" + "\n".join(f"{a} {b}" for a, b in iv)

# hand-picked edge cases
for iv in [
    [(0, 1)],
    [(0, 1000)],
    [(1, 4), (2, 5), (7, 9)],
    [(1, 2), (2, 3), (3, 4)],           # half-open: never overlap -> 1
    [(0, 5), (1, 6), (2, 7)],           # all three overlap -> 3
    [(1, 2), (1, 2), (1, 2)],           # identical -> 3
    [(0, 10), (1, 2), (3, 4), (5, 6)],  # one big over singletons -> 2
    [(0, 1000)] * 10,                   # ten identical -> 10
    [(0, 2), (2, 4), (4, 6), (1, 5)],
    [(5, 6), (1, 2), (3, 4)],           # disjoint, out of order -> 1
    [(0, 3), (0, 3), (1, 2), (1, 2)],
    [(0, 1), (0, 2), (0, 3), (0, 4)],   # nested starts -> 4
    [(10, 20), (15, 25), (18, 30), (26, 40)],
]:
    add(fmt(iv))
# large stress
add(fmt([(0, 1000)] * 500))
add(fmt([(i, i + 1) for i in range(500)]))
add(fmt([(i, i + 2) for i in range(500)]))
add(fmt([(0, 1000 - i) for i in range(500)]))

while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 20),
                       random.randint(20, 100), 500 if random.random() < 0.05 else 50])
    span = random.choice([5, 20, 100, 1000])
    width = random.choice([1, 3, 10, span])
    iv = []
    for _ in range(n):
        s = random.randint(0, 1000 - 1)
        e = min(1000, s + random.randint(1, width))
        iv.append((s, e))
    add(fmt(iv))

print(json.dumps(tests))
