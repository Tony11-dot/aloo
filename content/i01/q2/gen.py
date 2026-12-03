import json, random
random.seed(70102)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
add(fmt([0])); add(fmt([1])); add(fmt([3, 0, 1, 4])); add(fmt([1, 2])); add(fmt([0, 2])); add(fmt([0, 1])); add(fmt([2, 0, 1]))
add(fmt([5, 2, 0, 1, 4])); add(fmt([0, 1, 2, 3])); add(fmt([1, 2, 3, 4])); add(fmt(list(range(1, 2001)))); add(fmt(list(range(0, 2000))))
while len(tests) < 200:
    r = random.random()
    n = random.randint(1, 8) if r < 0.25 else random.randint(9, 100) if r < 0.7 else random.randint(100, 400) if r < 0.97 else random.randint(600, 2000)
    a = list(range(n + 1))
    miss = random.choice([0, n, random.randint(0, n), random.randint(0, n)])
    a.remove(miss)
    if random.random() < 0.85: random.shuffle(a)
    add(fmt(a))

print(json.dumps(tests))
