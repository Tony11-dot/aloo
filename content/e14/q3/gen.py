import json, random
random.seed(1403)
B = 10**9
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
tests = [fmt([1, 2, 2, 2, 5, 7, 7], 2), fmt([1, 2, 2, 2, 5, 7, 7], 7), fmt([1, 2, 2, 2, 5, 7, 7], 4),
         fmt([5], 5), fmt([5], 4), fmt([5], 6), fmt([3, 3], 3), fmt([3, 4], 3), fmt([3, 4], 4), fmt([3, 4], 2),
         fmt([3, 4], 5), fmt([-B, B], -B), fmt([-B, B], B), fmt([-B, B], 0), fmt([-B] * 10, -B),
         fmt([B] * 10, B), fmt([0] * 2000, 0), fmt([0] * 2000, 1), fmt([0] * 1999 + [1], 1), fmt([0] + [1] * 1999, 0),
         fmt([0] + [1] * 1999, 1), fmt(list(range(2000)), 0), fmt(list(range(2000)), 1999), fmt(list(range(2000)), 777),
         fmt(sorted([7] * 1000 + list(range(1000))), 7), fmt([1, 1, 1, 2, 2, 3], 1), fmt([1, 2, 2, 3, 3, 3], 3),
         fmt([-5, -5, -3, -3, -3, -1], -3), fmt([-5, -5, -3, -3, -3, -1], -4), fmt([2, 4, 6, 8], 9)]
while len(tests) < 200:
    r = random.random()
    if r < 0.45:
        n = random.randint(1, 30)
    elif r < 0.9:
        n = random.randint(30, 200)
    else:
        n = random.randint(200, 600)
    span = random.choice([2, 3, 10, max(1, n // 5), n, 1000])
    base = random.choice([0, random.randint(-100, 100), random.randint(-B, B - span)])
    a = sorted(random.randint(base, base + span) for _ in range(n))
    k = random.random()
    if k < 0.85:   # x appears (chosen by position, so long runs are picked more often)
        x = random.choice(a)
    elif k < 0.9:
        x = a[0] - random.randint(1, 5) if a[0] - 5 >= -B else a[0]
    elif k < 0.95:
        x = a[-1] + random.randint(1, 5) if a[-1] + 5 <= B else a[-1]
    else:          # a gap inside the array
        gaps = [a[i - 1] + 1 for i in range(1, n) if a[i] - a[i - 1] > 1]
        x = random.choice(gaps) if gaps else random.choice(a)
    t = fmt(a, x)
    if t not in tests:
        tests.append(t)
for t in tests:
    lines = t.split('\n')
    a = list(map(int, lines[1].split()))
    assert a == sorted(a) and all(-B <= v <= B for v in a) and -B <= int(lines[2]) <= B and 1 <= len(a) <= 2000
print(json.dumps(tests))
