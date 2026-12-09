import json, random
random.seed(3011001)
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

def pair(n1, n2, overlap, lo=-1000, step=8):
    pool = rising(n1 + n2, lo, step)
    a, b = [], []
    for v in pool:
        r = random.random()
        if r < overlap: a.append(v); b.append(v)
        elif r < (1 + overlap) / 2: a.append(v)
        else: b.append(v)
    return a, b
for a, b in [([], []), ([1], []), ([], [1]), ([1], [1]), ([1], [2]), ([2], [1]), ([3, 6, 9, 10], [1, 3, 4, 9]), ([1, 2, 3], [1, 2, 3]), ([1, 2], [3, 4]), ([3, 4], [1, 2]), ([-5, 5], [0])]:
    add(L(a) + "\n" + L(b))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(6, 40), random.randint(40, 500)])
    a, b = pair(n, random.choice([n, random.randint(0, n)]), random.choice([0, 0.2, 0.5, 0.9]))
    if random.random() < 0.08: a = []
    elif random.random() < 0.08: b = []
    add(L(a) + "\n" + L(b))

print(json.dumps(tests))
