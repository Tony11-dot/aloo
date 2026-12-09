import json, random
random.seed(3003001)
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

for a in [[], [1], [1, 2], [2, 1], [1, 2, 1], [1, 1, 1], [2, 1, 2], [1, 2, 2, 1], [1, 3, 2, 3, 1], [5, 4, 3, 2, 1], [1, 2, 3, 4, 5], [1, 5, 2, 7, 7, 3, 9, 4], [0, -1, 0, -1, 0], [3, 3, 4, 3, 3]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(3, 10), random.randint(10, 60), random.randint(60, 1000)])
    hi = random.choice([2, 5, 50, 1000])
    add(L(rnd(n, -hi, hi)))

print(json.dumps(tests))
