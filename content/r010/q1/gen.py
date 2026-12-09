import json, random
random.seed(3010001)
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

def ranges(m):
    rs, low = [], random.randint(-60, 10)
    for _ in range(m):
        ln = random.choice([0, 0, 1, 2, 3, 6])
        rs.append((low, low + ln)); low += ln + random.randint(1, 6)
    return rs
def case(m, miss):
    rs = ranges(m)
    inside = sorted(set(v for a, b in rs for v in range(a, b + 1)))
    covered = set(inside)
    outside = [v for v in range(rs[0][0] - 5, rs[-1][1] + 6) if v not in covered]
    vals = set(random.sample(inside, random.randint(1, min(len(inside), 30))))
    if miss: vals.update(random.sample(outside, random.randint(1, min(3, len(outside)))))
    a = sorted(vals)
    return L(a) + "\n" + str(m) + "\n" + "\n".join("%d %d" % r for r in rs)
fixed = [([5], [(5, 5)]), ([5], [(6, 9)]), ([10], [(6, 9)]), ([6, 9], [(6, 9)]), ([-9, -8, -7, 12, 14, 15], [(-20, -10), (-9, 0), (2, 4), (12, 12), (14, 17)]),
         ([1, 5, 8, 12], [(-20, -10), (-9, 0), (1, 6), (9, 12), (20, 100)]), ([0, 1], [(-5, 0), (2, 9)]), ([1, 2, 3], [(1, 1), (2, 2), (3, 3)]),
         ([1, 2, 3], [(1, 1), (3, 3)]), ([3], [(1, 1), (2, 2), (3, 3)]), ([0], [(1, 1), (2, 2)]), ([4], [(1, 1), (2, 2)])]
for a, rs in fixed:
    add(L(a) + "\n" + str(len(rs)) + "\n" + "\n".join("%d %d" % r for r in rs))
while len(tests) < 140:
    add(case(random.choice([1, 2, random.randint(2, 8), random.randint(8, 40)]), random.random() < 0.5))
# last, so that a slow solution's timeouts cost only these tests: chains of 80,000 to 150,000 nodes, where an
# O(N^2) method needs billions of steps (the value outside every range is near the end, so it does not stop early)
big = []
while len(big) < 60:
    n = random.randint(80000, 150000)
    k = 0 if len(big) % 2 == 0 else random.randint(n * 9 // 10, n)
    t = "large %d %d %d" % (n, k, random.randint(1, 2 ** 31 - 1))
    if t not in seen: big.append(t); add(t)

print(json.dumps(tests))
