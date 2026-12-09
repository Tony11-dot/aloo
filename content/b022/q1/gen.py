import json, random
random.seed(3022001)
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

for a in [[4], [1, 2], [2, 1], [5, 11, 6, 9, 3], [-8, -2, -5], [3, 3, 3], [1, 2, 3, 2, 1], [-1000, 1000]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 1000)])
    a = rnd(n, -random.choice([9, 1000]), random.choice([9, 1000]))
    if random.random() < 0.3: a[random.choice([0, n - 1])] = 5000             # the largest at an end
    add(L(a))

print(json.dumps(tests))
