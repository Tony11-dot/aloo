import json, random
random.seed(3008001)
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

def arranged(h, lo=-500, hi=500):
    s = random.randint(lo + 1, hi)
    a = rnd(h, lo, s - 1); b = rnd(h, s, hi)
    return a + b
for a in [[1, 2], [2, 1], [2, 2], [1], [1, 2, 3], [3, -4, 4, 7, 15, 9], [5, 1, 4, 6], [1, 1, 2, 2], [1, 2, 2, 3], [0, 0, 1, 1], [-5, -6, -1, -2]]:
    add(L(a))
while len(tests) < 200:
    h = random.choice([random.randint(1, 4), random.randint(4, 30), random.randint(30, 500)])
    a = arranged(h)
    r = random.random()
    if r < 0.12: a = a + [random.randint(max(a) + 1, max(a) + 50)]                     # odd: one more, still bigger
    elif r < 0.27:
        i, j = random.randrange(h), random.randrange(h, 2 * h); a[i], a[j] = a[j], a[i]   # one pair across the halves
    elif r < 0.4:
        i = random.randrange(h); a[i] = min(a[h:])                                         # an equal number across
    elif r < 0.45: a = rnd(2 * h, -9, 9)
    add(L(a))

print(json.dumps(tests))
