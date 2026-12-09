import json, random
random.seed(3009001)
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

for a in [[1], [9], [10], [100], [92, 4, 543], [10, 7], [7, 10], [2000000000], [1, 1], [101, 1001], [9, 99, 999, 9999]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(5, 40), random.randint(40, 300)])
    hi = random.choice([9, 99, 10 ** 4, 10 ** 6, 2 * 10 ** 9])
    a = [random.randint(1, hi) if random.random() < 0.85 else random.choice([10, 100, 1000, 10 ** 9, 2 * 10 ** 9]) for _ in range(n)]
    add(L(a))

print(json.dumps(tests))
