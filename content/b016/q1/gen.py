import json, random
random.seed(3016001)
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

for a in [[], [9], [1, 2], [2, 1], [4, 6, 2, 5], [1, 2, 1], [3, 3, 3], [1, 2, 3, 4, 5, 6, 7]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 1000)])
    add(L(rnd(n, -999, 999)))

print(json.dumps(tests))
