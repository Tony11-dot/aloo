import json, random
random.seed(107901)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

def valley(n, i, step=20):
    # strictly falling up to index i, strictly rising after it
    a = [0] * n
    a[i] = random.randint(-1000, 1000)
    for k in range(i - 1, -1, -1): a[k] = a[k + 1] + random.randint(1, step)
    for k in range(i + 1, n): a[k] = a[k - 1] + random.randint(1, step)
    return a
for a in [[5, 4, 3, 4, 5, 6, 7, 8, 9, 10], [1, 3, 8, 9], [9, 8, 3, 1], [7], [2, 1], [1, 2], [3, 1, 2], [10, 1, 10]]:
    add(arr(a))
for n in [10000, 9000]:
    add(arr(valley(n, random.randrange(n), 3)))
add(arr(valley(4000, 0, 3)))
add(arr(valley(4000, 3999, 3)))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(10, 200), random.randint(200, 600)])
    i = random.choice([0, n - 1, random.randrange(n), random.randrange(n)])
    add(arr(valley(n, i)))

print(json.dumps(tests))
