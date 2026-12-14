import json, random
random.seed(107101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

def num():
    r = random.random()
    if r < 0.3: return str(random.randint(-1000, 1000))
    if r < 0.6: return f"{random.randint(-1000, 1000)}.{random.randint(0, 9)}"
    return f"{random.randint(-100000, 100000)}.{random.randint(0, 99):02d}"
for t in ["1.5 2.25", "-3 7.1", "0 0", "5 5", "2.5 -2.5", "100000 -0.01", "-7.75 -7.5", "0.5 0.25"]:
    add(t)
while len(tests) < 200:
    a = num()
    b = num() if random.random() < 0.92 else a
    add(f"{a} {b}")

print(json.dumps(tests))
