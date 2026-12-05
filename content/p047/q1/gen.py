import json, random
random.seed(104701)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(r, c, v): return f"{r} {c}\n" + " ".join(map(str, v))
add(fmt(1, 1, [1])); add(fmt(1, 1, [0])); add(fmt(3, 3, [0,1,0,0,1,0,0,1,0])); add(fmt(2, 2, [1,1,1,0])); add(fmt(2, 2, [1,1,1,1])); add(fmt(3, 3, [1]*9)); add(fmt(4, 4, [0,0,0,0,0,1,1,0,0,1,1,0,0,0,0,0])); add(fmt(1, 5, [1,1,1,0,0])); add(fmt(5, 1, [1,1,1,0,0]))
add(fmt(20, 20, [random.randint(0, 1) for _ in range(400)]))
while len(tests) < 200:
    r = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 20, random.randint(1, 20)]); c = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 20, random.randint(1, 20)])
    p = random.choice([0.2, 0.4, 0.5, 0.7])
    add(fmt(r, c, [1 if random.random() < p else 0 for _ in range(r * c)]))

print(json.dumps(tests))
