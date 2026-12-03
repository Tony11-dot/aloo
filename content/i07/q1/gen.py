import json, random
random.seed(70701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
for a in [[3, 0, 2, 0, 4, 0, 1], [5], [0], [1, 2], [2, 1], [3, 0, 3], [0, 0, 0], [1, 2, 3, 4], [4, 3, 2, 1], [5, 1, 1, 5], [2, 0, 2, 0, 2], [0, 5, 0, 5, 0], [4, 0, 0, 0, 1],
          [1, 0, 0, 0, 4], [3, 1, 2, 1, 3, 1, 2], [10000, 0, 10000], [10000] * 2000, [0, 10000] * 1000, [5, 4, 1, 2], [2, 6, 3, 8, 2, 7, 2, 5, 0]]:
    add(fmt(a))
add(fmt([10000] + [0] * 1998 + [10000]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 15), random.randint(15, 100), random.randint(100, 300)])
    if random.random() < 0.03: n = random.randint(500, 2000)
    hi = random.choice([3, 6, 10, 100, 10000])
    r = random.random()
    if r < 0.2:      # a valley: high walls and a low middle
        a = [random.randint(hi // 2, hi) if i < 2 or i >= n - 2 else random.randint(0, hi // 3 + 1) for i in range(n)]
    elif r < 0.35:   # a mountain
        p = random.randint(0, n - 1)
        a = [max(0, min(hi, hi - abs(i - p) * random.randint(0, 2))) for i in range(n)]
    else:
        a = [random.randint(0, hi) for _ in range(n)]
    add(fmt(a))

print(json.dumps(tests))
