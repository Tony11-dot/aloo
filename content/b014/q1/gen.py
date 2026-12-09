import json, random
random.seed(3014001)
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

for a, x in [([], 1), ([1], 1), ([1], 2), ([5, 11, 6, 9, 3], 9), ([5, 11, 6, 9, 3], 4), ([5, 11, 6, 9, 3], 5), ([5, 11, 6, 9, 3], 3), ([2, 2], 2), ([1, 2, 3], 0)]:
    add(L(a) + "\n" + str(x))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 60), random.randint(60, 1000)])
    a = rnd(n, -999, 999)
    x = random.choice(a) if random.random() < 0.5 else random.choice([v for v in range(-1005, 1005) if v not in set(a)])
    add(L(a) + "\n" + str(x))

print(json.dumps(tests))
