import json, random
random.seed(3018001)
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

for a, b in [([], []), ([1], []), ([], [1]), ([1], [1]), ([1], [2]), ([6, 2, 8, 9], [6, 2, 8, 9]), ([6, 2, 8, 9], [6, 8, 2, 9]), ([1, 2], [1, 2, 3]), ([1, 2, 3], [1, 2]), ([5, 5], [5, 5]), ([2, 1], [1, 2])]:
    add(L(a) + "\n" + L(b))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 60), random.randint(60, 300)])
    a = rnd(n, 0, random.choice([3, 9, 999])); b = list(a)
    r = random.random()
    if r < 0.15: b[random.randrange(n)] += 1                                    # one value differs
    elif r < 0.27: k = random.randrange(1, n) if n > 1 else 0; b = b[k:] + b[:k] # a rotation
    elif r < 0.4: b = b + [random.randint(0, 9)]                                # q2 one longer
    elif r < 0.48: b = b[:-1]                                                   # q2 one shorter
    elif r < 0.52: b = rnd(n, 0, 9)
    add(L(a) + "\n" + L(b))

print(json.dumps(tests))
