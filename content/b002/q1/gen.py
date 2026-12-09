import json, random
random.seed(3002001)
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

for a in [[], [2], [3], [-2], [-3], [0], [1, 3, 5], [2, 4, 6], [-1, -2, -3, -4], [6, 3, 4, -7, 0, 5], [7, 8], [8, 7], [1000, -1000, 999]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 60), random.randint(60, 1000)])
    hi = random.choice([9, 100, 1000])
    a = rnd(n, -hi, hi)
    if random.random() < 0.15: a = [x | 1 for x in a]          # all odd
    add(L(a))

print(json.dumps(tests))
