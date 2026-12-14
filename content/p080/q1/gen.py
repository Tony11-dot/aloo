import json, random
random.seed(108001)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for t in ["3\n10\n0", "1\n-5", "1\n0", "2\n0", "2000\n0", "5\n4\n3\n2\n1\n0", "7\n-1"]:
    add(t)
while len(tests) < 200:
    k = random.randint(1, 8)
    vals = [random.choice([random.randint(1, 10), random.randint(1, 200), random.randint(1, 2000)]) for _ in range(k)]
    add('\n'.join(map(str, vals + [random.choice([0, -1, -100])])))

print(json.dumps(tests))
