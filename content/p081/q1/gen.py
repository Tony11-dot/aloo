import json, random
random.seed(108101)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a, *extra):
    return f"{len(a)}\n{' '.join(map(str, a))}" + ''.join(f"\n{x}" for x in extra)

LIM = 2 ** 31 - 1
for t in ["2 10", "-3 3", "7 0", "0 0", "0 5", "1 30", "-1 7", "-1 8", "2 30", "-2 31", "10 9", "46340 2"]:
    add(t)
while len(tests) < 200:
    b = random.choice([random.randint(-10, 10), random.randint(-100, 100), random.randint(-1000, 1000)])
    e = random.randint(0, 31)
    while abs(b) > 1 and abs(b) ** e > LIM: e -= 1
    add(f"{b} {e}")

print(json.dumps(tests))
