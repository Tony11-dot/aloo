import json, random
random.seed(3007001)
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

for a, n in [([1, 2], 0), ([1, 2], 1), ([5, 1, 2, 8, 4], 2), ([7, 3, 9], 0), ([1, 2, 3, 4], 3), ([9], 0), ([1, 1, 2], 1), ([1, 2, 3], 2), ([4, 4, 4, 4], 2)]:
    add(L(a) + "\n" + str(n))
while len(tests) < 200:
    m = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 1000)])
    n = random.choice([0, 1, m - 1] + [random.randrange(1, m) for _ in range(5)])
    add(L(rnd(m, -999, 999)) + "\n" + str(n))

print(json.dumps(tests))
