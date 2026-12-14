import json, random
random.seed(107501)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for s, k in [(1, 1500), (7, 2000), (0, 1800), (42, 3000)]:
    add(f"{s} {k}")
while len(tests) < 200:
    add(f"{random.randint(0, 100000)} {random.randint(1500, 3000)}")

print(json.dumps(tests))
