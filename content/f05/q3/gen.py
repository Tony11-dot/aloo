import json, random
random.seed(50301)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
tests = [fmt([1,3,3,5,8], 3), fmt([1,3,3,5,8], 4), fmt([1,3,3,5,8], 9), fmt([1,3,3,5,8], 0), fmt([5], 5), fmt([5], 4), fmt([5], 6), fmt([2,2,2,2], 2),
  fmt([2,2,2,2], 3), fmt([2,2,2,2], 1), fmt([1,2], 2), fmt([1,2], 1), fmt([-5,-3,0,4], -3), fmt([-5,-3,0,4], -4), fmt([1,2,3,4,5,6,7], 7), fmt([1,2,3,4,5,6,7], 8)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 6, 10, 20, 50, 100, 300, 500])
    span = random.choice([n // 2 + 1, n, 3 * n, 1000])
    a = sorted(random.randint(-span, span) for _ in range(n))
    r = random.random()
    if r < 0.6: x = random.choice(a) + random.choice([0, 0, 1, -1])
    elif r < 0.85: x = random.randint(a[0] - 2, a[-1] + 2)
    else: x = random.choice([a[-1] + 1, a[-1], a[0] + 1, a[-1] + 5])
    if x <= a[0] and random.random() < 0.7: x = a[-1] - random.randint(0, max(0, len(a) // 2))
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
