import json, random
random.seed(106701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for c, a in [([1, 2, 5], 11), ([2], 3), ([1], 0), ([1, 3, 4], 6), ([2], 0), ([5], 5), ([7], 6), ([1, 7, 10], 14), ([186, 419, 83, 408], 6249), ([3, 7], 11), ([3, 7], 8),
             ([1], 10000), ([10000], 10000), ([9999, 2], 10000), ([2, 4, 6], 9999), ([1, 5, 10, 25, 50, 100], 9999), ([25, 10, 1], 30), ([9, 6, 5, 1], 11)]:
    add(arr(c, a))
while len(tests) < 200:
    n = random.randint(1, 12)
    top = random.choice([10, 50, 500, 10000])
    c = random.sample(range(1, top + 1), min(n, top))
    a = random.choice([random.randint(0, 50), random.randint(0, 1000), random.randint(0, 10000)])
    add(arr(c, a))

print(json.dumps(tests))
