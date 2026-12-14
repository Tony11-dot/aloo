import json, random
random.seed(108401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for t in ["2\n6\n3", "2\n1\n2", "1\n30", "1\n4", "1\n5", "3\n1\n2\n3", "1\n29"]:
    add(t)
while len(tests) < 200:
    q = random.randint(1, 3)
    add(f"{q}\n" + '\n'.join(str(random.choice([random.randint(1, 12), random.randint(1, 24), random.randint(20, 28)])) for _ in range(q)))

print(json.dumps(tests))
