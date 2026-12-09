import json, random
random.seed(4012001)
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

for a, x in [([], 3), ([7], 7), ([7], 1), ([4, 7, 1, 7, 9], 7), ([2, 5, 8], 6), ([7, 7, 1], 7), ([1, 7, 7], 7), ([3, 3, 3], 3), ([1, 2, 3], 3), ([3, 2, 1], 1)]:
    add(L(a) + "\n" + str(x))
while len(tests) < 180:
    n = random.choice([random.randint(1, 10), random.randint(10, 80), random.randint(80, 1000)])
    k = random.choice([3, 20, 999])
    a = rnd(n, -k, k)
    x = random.choice(a) if random.random() < 0.8 else k + 1
    add(L(a) + "\n" + str(x))

print(json.dumps(tests))
