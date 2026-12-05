import json, random
random.seed(100301)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

for n in list(range(0, 26)) + [1999, 2000, 1998, 1997, 997, 998, 999, 1000, 1009, 1010]:
    add(str(n))
while len(tests) < 200:
    add(str(random.choice([random.randint(26, 200), random.randint(200, 2000)])))

print(json.dumps(tests))
