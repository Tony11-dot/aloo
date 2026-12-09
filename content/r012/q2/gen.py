import json, random
random.seed(3017002)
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

for n in range(1, 8):
    add(L([5, 11, 6, 9, 3, 6, 3]) + "\n" + str(n))
for a, n in [([7], 1), ([1, 2], 1), ([1, 2], 2), ([1, 2, 1], 2), ([1, 3, 2], 2), ([1, 3, 2, 5], 2), ([0, 0, 0, 0], 2), ([1, 3, 2, 9], 2)]:
    add(L(a) + "\n" + str(n))
while len(tests) < 200:
    size = random.choice([random.randint(3, 10), random.randint(10, 60), random.randint(60, 300)])
    n = random.choice([2, 2, 3, random.randint(2, max(2, size // 3)), random.randint(2, size - 1)])
    a = rnd(size, -30, 30)
    ks = list(range(n, size + 1, n))
    r = random.random()
    if ks[-1] == size and random.random() < 0.7:
        size += 1; a.append(random.randint(-30, 30))                                 # keep the last multiple inside
    magic_at(a, ks) if r < 0.75 else None
    if 0.5 < r < 0.75: a[random.choice(ks) - 1] += random.choice([-1, 1])          # all magic but one
    add(L(a) + "\n" + str(n))

print(json.dumps(tests))
