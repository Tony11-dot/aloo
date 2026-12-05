import json, random
random.seed(104401)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def arr(a):
    return f"{len(a)}\n{' '.join(map(str, a))}"

def fmt(iv): return f"{len(iv)}\n{' '.join(str(a) for a, b in iv)}\n{len(iv)}\n{' '.join(str(b) for a, b in iv)}"
add(fmt([(0, 1)])); add(fmt([(0, 1440)])); add(fmt([(0, 10), (10, 20), (20, 30)])); add(fmt([(0, 30), (5, 10), (15, 20)])); add(fmt([(1439, 1440), (1439, 1440)])); add(fmt([(0, 1)] * 500)); add(fmt([(0, 1440)] * 500)); add(fmt([(5, 6), (5, 6), (6, 7)]))
add(fmt([(i, i + 1) for i in range(500)])); add(fmt([(i, 1440 - i) for i in range(500)]))
while len(tests) < 200:
    n = random.choice([random.randint(1, 6), random.randint(3, 30), random.randint(30, 200), random.randint(200, 500) if random.random() < 0.05 else 60])
    span = random.choice([10, 60, 300, 1440])
    iv = []
    for _ in range(n):
        a = random.randint(0, span - 1)
        b = min(1440, a + random.randint(1, max(1, span // random.choice([1, 3, 10]))))
        iv.append((a, b))
    add(fmt(iv))

print(json.dumps(tests))
