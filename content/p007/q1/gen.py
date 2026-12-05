import json, random
random.seed(100701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for a, t in [([5],5),([5],4),([5],6),([1,3,5,6],5),([1,3,5,6],2),([1,3,5,6],7),([1,3,5,6],0),([1,3,5,6],1),([1,3,5,6],6),([-20000,20000],-20000),([-20000,20000],20000),([-20000,20000],0),([-20000,20000],-20001 + 1),([2,4],3),([2,4],4),([2,4],2)]:
    add(arr(a) + "\n" + str(t))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(5, 40), random.randint(40, 300), random.randint(300, 2000) if random.random() < 0.08 else 100])
    span = random.choice([n + 2, 3 * n, 40001]) if n < 13000 else 40001
    lo = random.randint(-20000, 20000 - min(span, 40000))
    a = sorted(random.sample(range(lo, lo + min(max(span, n), 40001 - (lo + 20000))), n)) if lo + min(max(span, n), 40001) <= 20001 and False else sorted(random.sample(range(-20000, 20001), n)) if span >= 40001 else None
    if a is None:
        base = random.randint(-20000, 20000 - 3 * n)
        a = sorted(random.sample(range(base, base + 3 * n), n))
    r = random.random()
    if r < 0.4: t = random.choice(a)
    elif r < 0.55: t = a[0] - random.randint(1, 3) if a[0] > -19997 else a[0]
    elif r < 0.7: t = a[-1] + random.randint(1, 3) if a[-1] < 19997 else a[-1]
    else: t = random.randint(a[0], a[-1])
    add(arr(a) + "\n" + str(max(-20000, min(20000, t))))

print(json.dumps(tests))
