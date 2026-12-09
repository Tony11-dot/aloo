import json, random
random.seed(3017001)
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

def magic_at(a, positions):                          # make the items at these positions (from 1) magic
    for p in positions:
        if 1 < p < len(a): a[p - 1] = a[p - 2] + a[p]
    return a

fixed = [([5, 11, 6, 9, 3, 6, 3], m) for m in range(1, 8)] + [([7], 1), ([1, 2], 1), ([1, 2], 2), ([1, 2, 1], 2), ([1, 3, 2], 2), ([0, 0, 0], 2), ([0, 0, 0], 3), ([2, 5, 3], 3)]
for a, m in fixed:
    add(L(a) + "\n" + str(m))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 300)])
    a = rnd(n, -50, 50)
    r = random.random()
    if r < 0.5 and n > 2: m = random.randint(2, n - 1); magic_at(a, [m])                 # a magic item
    elif r < 0.65 and n > 2: m = random.randint(2, n - 1); magic_at(a, [m]); a[m - 1] += random.choice([-1, 1])
    elif r < 0.8: m = n; a[n - 1] = a[n - 2]                                                    # the last item: never magic, even if it equals the one before
    else: m = random.randint(1, n)
    add(L(a) + "\n" + str(m))

print(json.dumps(tests))
