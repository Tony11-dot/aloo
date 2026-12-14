import json, random
random.seed(106301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[1, 2, 3, 1, 2, 1], [4, 5, 6], [7, 7, 1, 7], [5], [7, 7], [1, 2, 1], [1, 2, 3, 4, 1], [1, 2, 3, 4, 1, 1], [3, 1, 2, 3, 9, 9], [1, 2, 3, 1, 2, 3],
          list(range(-1000, 1001)), list(range(-1000, 1001)) * 2, [3] * 5000, list(range(-1000, 1001)) + [0], [1000, -1000] * 10]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 8), random.randint(8, 60), random.randint(60, 600), 200])
    span = random.choice([3, 20, 200, 2001])
    a = [random.randint(-1000, -1000 + span - 1) for _ in range(n)]
    if random.random() < 0.4:
        a = random.sample(range(-1000, 1001), min(n, 2001))
        if random.random() < 0.7 and len(a) > 2:
            i = random.randrange(len(a) - 1); d = random.randint(1, min(60, len(a) - 1 - i)); a[i + d] = a[i]
    add(arr(a))

print(json.dumps(tests))
