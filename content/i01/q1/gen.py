import json, random
random.seed(70101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def build(n, pool=None):
    t = random.randint(-2000, 2000)
    p = random.randint(max(-1000, t - 1000), min(1000, t + 1000))
    arr = [p, t - p]
    s = set(arr)
    if t % 2 == 0 and random.random() < 0.4 and t // 2 not in s and abs(t // 2) <= 1000:
        arr.append(t // 2); s.add(t // 2)
    tries = 0
    while len(arr) < n and tries < 2000:
        tries += 1
        x = random.choice(pool) if pool else random.randint(-1000, 1000)
        if (t - x) in s:
            continue
        arr.append(x); s.add(x)
    random.shuffle(arr)
    return arr, t
def fmt(arr, t): return f"{len(arr)}\n{' '.join(map(str, arr))}\n{t}"
for a, t in [([5, 1, 9, 3], 12), ([7, 7, 1], 14), ([-4, 8, 1, 5, 6], 2), ([1, 2], 3), ([-1000, 1000], 0), ([1000, 1000], 2000),
             ([-1000, -1000], -2000), ([0, 0], 0), ([4, 2, 4], 8), ([3, 6, 3], 6), ([0, 5, 0], 0), ([1, 4, 6, 3], 7)]:
    add(fmt(a, t))
while len(tests) < 200:
    r = random.random()
    if r < 0.3:
        n = random.randint(2, 8)
    elif r < 0.8:
        n = random.randint(9, 80)
    else:
        n = random.randint(100, 300)
    pool = random.sample(range(-1000, 1001), random.randint(3, 40)) if random.random() < 0.3 else None
    a, t = build(n, pool)
    add(fmt(a, t))

print(json.dumps(tests))
