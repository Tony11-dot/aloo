import json, random
random.seed(107701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

AL = 'abcdefghijklmnopqrstuvwxyz'
for t in ["2\nbabble\na", "1\nzzz", "1\na", "1\nz", "1\nabcdefghijklmnopqrstuvwxyz", "3\nab\nba\naa"]:
    add(t)
while len(tests) < 200:
    q = random.randint(1, 10)
    add(f"{q}\n" + '\n'.join(''.join(random.choice(AL) for _ in range(random.choice([random.randint(1, 8), random.randint(1, 100)]))) for _ in range(q)))

print(json.dumps(tests))
