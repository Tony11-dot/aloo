import json, random
random.seed(106101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

def case(n):
    a = list(range(n + 1)); m = random.choice(a); a.remove(m); random.shuffle(a); return a
for a in [[0], [1], [1, 0], [0, 1], [2, 0], [3, 0, 1], [9, 6, 4, 2, 3, 5, 7, 0, 1], list(range(1, 11)), list(range(10)), list(range(10000)), list(range(1, 10001))]:
    add(arr(a))
while len(tests) < 200:
    add(arr(case(random.choice([random.randint(1, 10), random.randint(10, 200), random.randint(200, 1000), 50]))))

print(json.dumps(tests))
