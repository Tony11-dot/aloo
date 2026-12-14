import json, random
random.seed(107301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[4, 6, 9, 8, 1, 4, 3, 1, 6, 4], [7, 7, 7], [1], [1, 2, 3], [3, 3, 1, 1, 2, 2], [1, 2, 1, 2, 1], [-1, 0, -1, 5], [5, 4, 3, 2, 1, 1, 2, 3, 4, 5]]:
    add(arr(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 10), random.randint(10, 60), random.randint(60, 300)])
    span = random.choice([2, 5, 20, 100, 1000])
    add(arr([random.randint(-span, span) for _ in range(n)]))

print(json.dumps(tests))
