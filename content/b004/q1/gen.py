import json, random
random.seed(3004001)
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

for a in [[], [5], [1, 2], [2, 1], [3, 3], [-2, 0, 5, 7, 12], [1, 4, 7, 7, 9], [1, 2, 3, 2], [2, 1, 2, 3], [1, 3, 2, 4]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(2, 8), random.randint(8, 60), random.randint(60, 1000)])
    a = rising(n)
    r = random.random()
    if r < 0.2:
        i = random.randrange(1, n); a[i] = a[i - 1]                    # one equal pair
    elif r < 0.4:
        i = random.randrange(1, n); a[i - 1], a[i] = a[i], a[i - 1]    # one pair out of order
    elif r < 0.45:
        a = rnd(n, -50, 50)
    add(L(a))

print(json.dumps(tests))
