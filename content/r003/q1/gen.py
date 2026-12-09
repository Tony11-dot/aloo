import json, random
random.seed(3020001)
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

for a in [[1], [9], [6, 9, 1], [1, 1, 1, 2], [9] * 9, [1] * 9, [1, 2], [2, 1], [5, 5, 5]]:
    add(L(a))
while len(tests) < 200:
    add(L(rnd(random.choice([random.randint(1, 4), random.randint(4, 9), 9]), 1, 9)))

print(json.dumps(tests))
