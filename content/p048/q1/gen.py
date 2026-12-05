import json, random
random.seed(104801)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for n in list(range(1, 13)) + [1500, 1499, 1000, 100, 500, 999, 1001, 1498]:
    add(str(n))
while len(tests) < 200:
    add(str(random.choice([random.randint(1, 60), random.randint(1, 1500), random.randint(1000, 1500)])))

print(json.dumps(tests))
