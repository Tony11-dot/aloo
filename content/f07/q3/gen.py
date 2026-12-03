import json, random
random.seed(70301)
def fmt(a, k): return f"{len(a)}\n{' '.join(map(str, a))}\n{k}"
tests = [fmt([2,-1,1], 2), fmt([1,2,3], 3), fmt([5], 5), fmt([5], 3), fmt([0], 1), fmt([0,0,0], 7), fmt([1,1,1,1], 1), fmt([-1,-2,-3], 3), fmt([-3], 3),
  fmt([-1], 5), fmt([4,5,0,-2,-3,1], 5), fmt([1000]*10, 1000), fmt([-1000]*10, 7), fmt([3,3,3,3], 3), fmt([1,-1,1,-1], 2), fmt([7,-7], 1000)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 6, 10, 20, 50, 100, 400])
    lim = random.choice([3, 10, 20, 1000])
    a = [random.randint(-lim, lim) for _ in range(n)]
    k = random.choice([1, 2, 3, 4, 5, 7, 10, 12, random.randint(1, 30), random.randint(1, 1000)])
    t = fmt(a, k)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
