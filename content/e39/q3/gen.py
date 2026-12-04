import json, random
random.seed(3903)
tests = []
def fi(a): return f"{len(a)}\n{' '.join(map(str, a))}"
def add(a):
    t = fi(a)
    if t not in tests: tests.append(t)
for a in [[1, 1, 1], [-1, 1, -1, 1], [1, 1, 0, 1], [0, 0, 0], [0], [1], [-1], [100], [-100], [5], [-5],
          [1, 0], [0, 1], [2, 0], [0, -1], [-1, 0], [1, -1], [-1, 1], [1, 1], [-1, -1], [2, 2], [2, -2],
          [3, 1, 1], [2, 0, 1], [1, 1, 1, 1, 1], [-1, -1, -1], [1, 1, -2], [1, -1, 1, -1], [2, -1, 1],
          [0, 0, 0, 1], [1, 0, 0, 0], [3, 0, 0, -3], [-2, 1, 1, 1], [1, 1, 1, -3], [1, 2, -1, 1],
          [100] * 100, [-100] * 100, [0] * 100, [1] * 100, [-1] * 100, [1] * 99 + [-1], [-1] + [1] * 99,
          [1] * 50 + [0] + [1] * 49, [2] * 100, [-2] * 100, [1, -1] * 50, [-1, 1] * 50, [99] + [0] * 99,
          [1] * 4 + [-3] + [1] * 5, [3, 2, 1, 0], [0, 1, 2, 3], [2, 1, -1, -2, 1], [1, 1, 1, -1, -1, -1]]:
    add(a)
for n in (1, 2, 3, 5, 10, 25):
    add([1] * n)
    add([-1] * n)
    add([1] * (n - 1) + [0])
    add([1] * (n - 1) + [n])
    add([-1] + [0] * (n - 1))
while len(tests) < 205:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 40, 100])
    r = random.random()
    if r < 0.4:
        m = random.choice([1, 2, 3])
        a = [random.randint(-m, m) for _ in range(n)]
    elif r < 0.7:
        a = [random.choice([0, 1, -1, 1, -1, 2, -2, n - 1, -(n - 1), n, -n]) for _ in range(n)]
        a = [max(-100, min(100, v)) for v in a]
    elif r < 0.9:
        a = [random.randint(-100, 100) for _ in range(n)]
    else:
        # a long staircase that needs exactly the allowed jumps, plus noise
        a = [1] * n
        for _ in range(random.randint(0, 3)):
            a[random.randrange(n)] = random.choice([0, -1, 2, -2])
    add(a)
print(json.dumps(tests))
