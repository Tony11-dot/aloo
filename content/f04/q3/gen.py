import json, random
random.seed(40301)
def fmt(arr, a, b, c): return f"{len(arr)}\n{' '.join(map(str, arr))}\n{a} {b} {c}"
tests = [fmt([-4,-2,2,4], 1, 3, 5), fmt([-2,-1,0,1,2], 0, 2, 1), fmt([5], 1, 1, 1), fmt([5], 0, 0, 7), fmt([1,2,3], 0, 0, 5), fmt([1,2,3], 0, -1, 0),
  fmt([1,2,3], 0, 1, 0), fmt([-3,-2,-1], 1, 0, 0), fmt([-3,-2,-1,0,1,2,3], 1, 0, 0), fmt([1,2,3,4,5], 1, -6, 0), fmt([1,2,3,4,5], 1, -5, 0),
  fmt([-5,-4,-3,-2,-1], 2, 4, 1), fmt([0,1,2,3], 3, -9, 2), fmt([-10,-5,0,5,10], 1, 0, -3), fmt([1,1,1], 1, 1, 1), fmt([3,3,4,4], 1, -7, 0),
  fmt([-1,0,1], 1, 1, 0), fmt([-1,0,1], 1, -1, 0), fmt([-100,100], 2, 0, 0), fmt([-100,100], 0, -3, 4), fmt([2,4,6,8], 1, -10, 3)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    n = random.choice([1, 2, 3, 4, 5, 8, 12, 20, 50, 100, 300]) if r < 0.95 else random.randint(300, 1000)
    lim = random.choice([5, 20, 100, 300])
    arr = sorted(random.randint(-lim, lim) for _ in range(n))
    a = random.choice([0, 0, 1, 1, 2, 3, 5, random.randint(0, 10)])
    b = random.choice([0, random.randint(-50, 50), random.randint(-500, 500), -2 * a * random.randint(-lim, lim)])
    c = random.randint(-100, 100)
    t = fmt(arr, a, b, c)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
