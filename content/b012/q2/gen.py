import json, random
random.seed(3012002)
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

for a in [[], [1], [1, 1], [1, 2], [7, 7, 7, 7], [1, 3, 5, 3, 1, 9, 4], [1, 2, 3], [1, 2, 1, 2], [2, 1, 1], [1, 2, 2], [3, 1, 2, 3, 2, 1]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 10), random.randint(10, 60), random.randint(60, 300)])
    k = random.choice([1, 3, 6, 20, 100, 1000])
    add(L(rnd(n, 0, k)))

print(json.dumps(tests))
