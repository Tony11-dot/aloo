import json, random
random.seed(3006002)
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

def sub_case(kind):
    n2 = random.choice([random.randint(1, 8), random.randint(8, 40), random.randint(40, 300)])
    hi = random.choice([3, 9, 100])
    b = rnd(n2, 0, hi)
    if kind == 'prefix':
        a = b[:random.randint(1, n2)]
    elif kind == 'inside':
        i = random.randrange(n2); j = random.randint(i + 1, n2); a = b[i:j]
    elif kind == 'near_prefix':                     # the start of lst2 with one later value changed
        a = b[:random.randint(1, n2)]
        if len(a) > 1: a[random.randrange(1, len(a))] += random.choice([-1, 1])
        else: a = a + [random.randint(0, hi)]
    elif kind == 'too_long':                        # all of lst2, then more
        a = b + rnd(random.randint(1, 3), 0, hi)
    elif kind == 'last':                            # one value, found only at the last node of lst2
        a = [b[-1]]
        if b.count(b[-1]) > 1: b = [v for v in b[:-1] if v != b[-1]] + [b[-1]]
        return L(a) + "\n" + L(b)
    elif kind == 'near':                            # a piece of lst2 with one value changed, or one too long
        i = random.randrange(n2); j = random.randint(i + 1, n2); a = b[i:j]
        if random.random() < 0.5: a[random.randrange(len(a))] += 1
        else: a = a + [random.randint(0, hi)]
    else:
        a = rnd(random.randint(1, min(n2 + 2, 12)), 0, hi)
    return L(a) + "\n" + L(b)
for a, b in [([1], [1]), ([1], [2]), ([1, 2], [1]), ([2], [1, 2]), ([1, 2], [2, 1]), ([3, 2, 4, 7], [9, 3, 3, 2, 4, 7, 8, 9]), ([4, 7, 8, 9], [3, 2, 4, 9, 7, 8]),
             ([8], [3, 2, 8]), ([1, 1, 2], [1, 1, 1, 2]), ([1, 2, 1, 2, 3], [1, 2, 1, 2, 1, 2, 3]), ([5, 5], [5]), ([7, 8], [7, 9, 7, 8])]:
    add(L(a) + "\n" + L(b))
while len(tests) < 200:
    add(sub_case(random.choice(['prefix', 'inside', 'inside', 'near', 'near', 'near', 'random', 'last'])))

print(json.dumps(tests))
