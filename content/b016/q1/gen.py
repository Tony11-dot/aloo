import json, random
random.seed(3021001)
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

def distinct(n):
    return sorted(random.sample(range(-1000, 1000), n))
for a in [[7], [1, 2], [2, 1], [1, 3, 2], [3, 1, 2], [2, 3, 1], [5, 7, 9, 1, 2], [-4, 0, 8, 20], [3, 2, 1], [1, 2, 4, 3], [4, 1, 2, 3]]:
    add(L(a))
while len(tests) < 200:
    n = random.choice([random.randint(3, 8), random.randint(8, 60), random.randint(60, 300)])
    s = distinct(n)
    k = random.randrange(n)
    a = s[k:] + s[:k]                                # a sorted queue, turned
    r = random.random()
    if r < 0.2:
        i = random.randrange(n - 1); a[i], a[i + 1] = a[i + 1], a[i]                # one pair swapped
    elif r < 0.26: a = a[:1] + a[1:][::-1] if n > 3 else a[::-1]
    elif r < 0.33: random.shuffle(a)
    elif r < 0.48 and n > 3:                                                         # two rising runs that do not join up:
        pick = set(random.sample(s, random.randint(2, n - 2)))                       # one drop, but the tail is bigger than the head
        a = sorted(pick) + sorted(v for v in s if v not in pick)
        if a[-1] < a[0]: a[0], a[-1] = a[-1], a[0]
    add(L(a))

print(json.dumps(tests))
