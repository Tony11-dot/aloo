import json, random
random.seed(70602)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(c, a): return f"{len(c)}\n{' '.join(map(str, c))}\n{a}"
for c, a in [([2, 5, 10], 13), ([4, 6], 7), ([1, 3, 4], 6), ([5], 0), ([5], 5), ([5], 3), ([1], 1000), ([2], 997), ([2], 1000), ([100], 1000), ([100], 999),
             ([1, 3, 4], 0), ([3, 4], 6), ([4, 3], 6), ([1, 5, 12], 15), ([2, 3], 7), ([7, 3, 1], 10), ([6, 9, 20], 43), ([6, 9, 20], 44), ([1, 2, 5], 11)]:
    add(fmt(c, a))
while len(tests) < 200:
    n = random.choice([1, 2, 3, 3, 4, 5, 6, 8, 10])
    mx = random.choice([6, 12, 30, 100])
    mx = max(mx, n)
    c = random.sample(range(1, mx + 1), n)
    if random.random() < 0.3 and 1 not in c: c[0] = 1
    c = list(dict.fromkeys(c))
    a = random.choice([random.randint(0, 20), random.randint(0, 60), random.randint(0, 200), random.randint(200, 1000)])
    add(fmt(c, a))

print(json.dumps(tests))
