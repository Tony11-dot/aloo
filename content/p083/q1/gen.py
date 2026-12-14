import json, random
random.seed(108301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for n in [5, 1, 2, 3, 10, 300, 299]:
    add(str(n))
while len(tests) < 200:
    add(str(random.choice([random.randint(1, 50), random.randint(1, 300)])))

print(json.dumps(tests))
