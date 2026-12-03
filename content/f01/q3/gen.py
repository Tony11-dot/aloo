import json, random
random.seed(10301)
def fmt(a, m): return f"{len(a)}\n{' '.join(map(str, a))}\n{m}"
def build(t, m, extra=0):
    # t numbers with pairwise different counts
    cnts = random.sample(range(1, t + 1 + extra), t)
    nums = random.sample(range(1, m + 1), t)
    a = []
    for v, c in zip(nums, cnts): a += [v] * c
    random.shuffle(a)
    return a
tests = [fmt([5,2,5,5,2,8], 8), fmt([1,3,3,3,4,4,4,4], 4), fmt([6,6,6], 7), fmt([1], 1), fmt([1], 5), fmt([5], 5),
         fmt([3,3], 3), fmt([2,1,1], 2), fmt([1,2,2], 2), fmt([4,4,4,4,4], 4), fmt([1,2,2,3,3,3], 3), fmt([3,2,2,1,1,1], 3),
         fmt([9,1,1,9,9,9,5,5,5,5,5], 9), fmt([1,1,1,2,2,3], 3), fmt([2,1,1,1,3,3], 3), fmt([7,7,7,7,1], 7), fmt([1,5,5], 1000)]
while len(tests) < 210:
    r = random.random()
    if r < 0.3: t = random.randint(1, 4); m = random.randint(t, 10)
    elif r < 0.8: t = random.randint(1, 12); m = random.randint(t, 60)
    elif r < 0.95: t = random.randint(5, 22); m = random.randint(t, 400)
    else: t = random.randint(10, 20); m = random.randint(1000, 5000)
    a = build(t, m, random.choice([0, 0, 2, 5]))
    tt = fmt(a, m)
    if tt not in tests: tests.append(tt)
print(json.dumps(tests))
