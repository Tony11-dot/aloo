import json, random
random.seed(70201)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
for a in [[1, 2, 9], [9, 9], [0], [9], [1, 2, 3], [8, 9, 9], [1, 0, 0], [9, 8, 9], [9] * 100, [9] * 99, [1] + [9] * 99, [1] + [0] * 99, [4, 9], [2, 0, 9, 9]]:
    add(fmt(a))
while len(tests) < 200:
    n = random.choice([random.randint(1, 5), random.randint(1, 5), random.randint(6, 30), random.randint(31, 100)])
    mode = random.random()
    a = [random.randint(0, 9) for _ in range(n)]
    if mode < 0.35:
        k = random.randint(1, n)
        a[n - k:] = [9] * k
    elif mode < 0.45:
        a = [9] * n
    elif mode < 0.55 and n > 1:
        a[random.randint(0, n - 1)] = 9
    if n > 1:
        a[0] = random.randint(1, 9) if a[0] == 0 else a[0]
    if a[0] == 0 and n > 1:
        a[0] = 1
    add(fmt(a))

print(json.dumps(tests))
