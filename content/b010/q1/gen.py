import json, random
random.seed(4010001)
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

for a in [[], [5], [1, 2], [2, 1], [7, 7], [7, 7, 7, 7], [3, 5, 9, 2, 4, 6, 8, 1], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [1, 2, 1, 2, 3], [1, 2, 3, 1, 2],
          [-5, -3, 0, 0, 4], [9, 1, 2, 3, 4, 5, 6]]:
    add(L(a))
while len(tests) < 180:
    n = random.choice([random.randint(2, 10), random.randint(10, 80), random.randint(80, 1000)])
    k = random.choice([3, 10, 1000])
    a = rnd(n, -k, k)
    if random.random() < 0.3:                            # a long run somewhere
        i = random.randint(0, n - 1); j = random.randint(i, n)
        a[i:j] = sorted(set(a[i:j]))
        a = a[:n]
    add(L(a))

print(json.dumps(tests))
