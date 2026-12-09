import json, random
random.seed(3018002)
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

for a, b in [([1], [1]), ([1], [2]), ([1, 2], [2, 1]), ([1, 2], [1, 2]), ([1, 2], [1, 2, 1]), ([4, 6, 5, 7], [5, 7, 4, 6]), ([1, 2, 3], [3, 2, 1]), ([1, 2, 3], [3, 1, 2]), ([1, 1, 2], [1, 2, 1]), ([1, 1, 2], [1, 2, 2])]:
    add(L(a) + "\n" + L(b))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 300)])
    a = rnd(n, 0, random.choice([2, 9, 999]))
    k = random.choice([0, 1, n - 1, random.randrange(n), random.randrange(n)])
    b = a[k:] + a[:k]
    r = random.random()
    if r < 0.3: b[random.randrange(n)] += 1                                     # a rotation with one value changed
    elif r < 0.4: b = b + [b[0]]
    elif r < 0.48: random.shuffle(b)
    add(L(a) + "\n" + L(b))

print(json.dumps(tests))
