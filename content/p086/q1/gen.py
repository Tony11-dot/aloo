import json, random
random.seed(108601)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

for a in [[2, 3, 7, 4, 11, 8, 1, 7], [1, 2, 3, 4], [5], [1, 2], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]:
    add(arr(a))
add(arr(list(range(4096))))
add(arr([random.randint(-1000, 1000) for _ in range(4096)]))
while len(tests) < 200:
    n = 2 ** random.choice([0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 10])
    add(arr([random.randint(-1000, 1000) for _ in range(n)]))

print(json.dumps(tests))
