import json, random
random.seed(3020002)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def L(a):
    """n, then the values (a chain from its first node, a queue from its head)"""
    return (str(len(a)) + "\n" + " ".join(map(str, a))).rstrip()

def rnd(n, lo, hi):
    return [random.randint(lo, hi) for _ in range(n)]

def rising(n, lo=-1000, step=20):
    """n strictly rising values"""
    v, x = [], lo
    for _ in range(n):
        x += random.randint(1, step)
        v.append(x)
    return v

def numq():
    return rnd(random.choice([random.randint(1, 3), random.randint(1, 9)]), 1, 9)
def text(qs):
    return str(len(qs)) + "\n" + "\n".join(L(a) for a in qs)
for qs in [[[5]], [[2, 6], [7, 2, 4], [2, 8], [1, 9, 6]], [[9, 9], [1, 1, 1]], [[1, 1, 1], [9, 9]], [[1], [2]], [[2], [1]], [[9] * 9, [1]], [[1], [9] * 9]]:
    add(text(qs))
while len(tests) < 200:
    m = random.choice([random.randint(1, 4), random.randint(4, 30)])
    qs = [numq() for _ in range(m)]
    if random.random() < 0.25: qs[0] = [9] * 9                              # the largest is first
    add(text(qs))

print(json.dumps(tests))
