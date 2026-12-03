import json, random
random.seed(70501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
for a in [[4, 1, 6, 2, 5], [7, 3], [5, 0, 5], [0, 0], [10000, 10000], [1, 2], [2, 1], [3, 1, 2], [1, 8, 6, 2, 5, 4, 8, 3, 7], [9, 1, 1, 1, 1, 9], [1, 9, 9, 1],
          [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [3, 3, 3, 3], [0, 10000, 0], [6, 1, 6, 1, 6, 1, 6]]:
    add(fmt(a))
add(fmt(list(range(1, 2001)))); add(fmt([10000] * 2000)); add(fmt(list(range(2000, 0, -1))))
while len(tests) < 200:
    n = random.choice([random.randint(2, 6), random.randint(4, 15), random.randint(15, 80), random.randint(80, 300)])
    if random.random() < 0.03: n = random.randint(500, 2000)
    hi = random.choice([5, 20, 100, 10000, 10000])
    a = [random.randint(0, hi) for _ in range(n)]
    r = random.random()
    if r < 0.15: a.sort()
    elif r < 0.25: a.sort(reverse=True)
    add(fmt(a))

print(json.dumps(tests))
