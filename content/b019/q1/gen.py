import json, random
random.seed(3019001)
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

for a, x in [([1, 1], 2), ([1, 2], 2), ([1, 2], 3), ([5, 4, 1, 4, 3, 15, 9], 10), ([5, 4, 1, 4, 3, 15, 9], 2), ([5, 4, 1, 4, 3, 15, 9], 8), ([5, 3], 10), ([5, 5], 10), ([-3, 3], 0), ([0, 7, 0], 0)]:
    add(L(a) + "\n" + str(x))
while len(tests) < 200:
    n = random.choice([random.randint(2, 6), random.randint(6, 40), random.randint(40, 300)])
    a = rnd(n, -random.choice([10, 1000]), random.choice([10, 1000]))
    sums = set(a[i] + a[j] for i in range(n) for j in range(i + 1, n))
    if random.random() < 0.5:
        i, j = random.sample(range(n), 2); x = a[i] + a[j]
    else:
        x = random.choice([2 * v for v in a] + [random.randint(-2000, 2000) for _ in range(3)])
        tries = 0
        while x in sums and tries < 50: x = random.randint(-2100, 2100); tries += 1
    add(L(a) + "\n" + str(x))

print(json.dumps(tests))
