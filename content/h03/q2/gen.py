import json, random
random.seed(203102)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n" + ' '.join(map(str, a)) + '\n'
for a in [[78, 46, 100, 17, 6], [0, 0, 7, 34, 0, 100], [50], [0], [100], [100, 100, 100], [0, 100], [50, 50, 49, 51]]:
    add(fmt(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(1, 30), random.randint(30, 120), random.randint(120, 1000)]) if random.random() < 0.97 else 1000
    pool = random.choice([list(range(101)), list(range(101)), [0, 100, 50], list(range(90, 101)), list(range(0, 11))])
    add(fmt([random.choice(pool) for _ in range(n)]))

print(json.dumps(tests))
