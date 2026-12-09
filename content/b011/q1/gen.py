import json, random
random.seed(4011001)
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

for a, x in [([], 8), ([5], 3), ([5], 5), ([5], 9), ([2, 4, 7, 9], 5), ([2, 4, 7, 9], 1), ([2, 4, 7, 9], 10), ([2, 4, 7, 9], 2), ([2, 4, 7, 9], 9),
             ([3, 3], 3), ([1, 1, 2, 2], 2), ([-5, 0, 5], 0), ([-5, 0, 5], -6)]:
    add(L(a) + "\n" + str(x))
while len(tests) < 180:
    n = random.choice([random.randint(1, 10), random.randint(10, 80), random.randint(80, 1000)])
    k = random.choice([5, 50, 1000])
    a = sorted(rnd(n, -k, k))
    r = random.random()
    x = a[0] - random.randint(0, 3) if r < 0.15 else a[-1] + random.randint(0, 3) if r < 0.3 else random.choice(a) if r < 0.5 else random.randint(-k, k)
    add(L(a) + "\n" + str(x))

print(json.dumps(tests))
