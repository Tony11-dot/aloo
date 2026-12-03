import json, random
random.seed(40401)
def fmt(arr, x): return f"{len(arr)}\n{' '.join(map(str, arr))}\n{x}"
tests = [fmt([-70,-20,50,100], 30), fmt([10,10,-10,-10,30], 0), fmt([5], 10), fmt([5], 5), fmt([5,5], 10), fmt([5,5,5], 10), fmt([5,5,5,5], 10),
  fmt([0,0,0], 0), fmt([0], 0), fmt([1,2], 3), fmt([1,2], 4), fmt([100,100], 200), fmt([-100,-100], -200), fmt([100,-100], 0), fmt([100,100,100], 200),
  fmt([-100,100,-100,100], 0), fmt([1,2,3,4,5,6], 7), fmt([1,2,3,4,5,6], 12), fmt([3,3,3,4], 6), fmt([50,50,50], 100), fmt([50,50,50], 99),
  fmt([1,2,3], 1000000000), fmt([1,2,3], -1000000000), fmt([-100,100], 201), fmt([-100,100], -201), fmt([7,-7,7,-7,0,0], 0)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    r = random.random()
    n = random.choice([2, 3, 4, 6, 10, 10, 20, 20, 50, 50, 100, 200, 250]) if r < 0.95 else random.randint(200, 260)
    mode = random.random()
    if mode < 0.4: arr = [random.randint(-100, 100) for _ in range(n)]
    elif mode < 0.7: arr = [random.randint(-5, 5) for _ in range(n)]
    elif mode < 0.85: arr = [random.choice([-100, 100, 0, 50, -50]) for _ in range(n)]
    else: arr = [random.randint(-100, 100)] * n
    x = random.choice([sum(random.sample(arr, 2)) if n >= 2 else 0] * 40 + [0, random.randint(-200, 200), random.randint(-10, 10), arr[0] * 2, 1000, -1000000000, 1000000000])
    t = fmt(arr, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
