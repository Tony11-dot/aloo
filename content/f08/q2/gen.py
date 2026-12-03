import json, random
random.seed(80201)
def fmt(a, b): return f"{len(a)}\n{' '.join(map(str, a))}\n{len(b)}\n{' '.join(map(str, b))}"
tests = [fmt([1,3,8], [7,9,10,11]), fmt([1,2], [3,4]), fmt([5], [5]), fmt([1], [2]), fmt([2], [1]), fmt([1,2,3], [4,5,6]), fmt([4,5,6], [1,2,3]),
  fmt([1,1,1], [1,1]), fmt([1], [1,2,3,4,5]), fmt([5], [1,2,3,4,5]), fmt([3], [1,2,4,5]), fmt([1,3,5,7], [2,4,6,8]), fmt([-5,-3], [-4,-2,0]),
  fmt([1000000], [-1000000]), fmt([-1000000, 1000000], [0]), fmt([2,2,2,2], [2,2,2,2,2])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 5, 8, 20, 60, 150, 300]); m = random.choice([1, 2, 3, 5, 8, 20, 60, 150, 300])
    mode = random.random()
    lim = random.choice([3, 10, 100, 1000000])
    if mode < 0.5:
        a = sorted(random.randint(-lim, lim) for _ in range(n)); b = sorted(random.randint(-lim, lim) for _ in range(m))
    elif mode < 0.75:
        a = sorted(random.randint(-lim, 0) for _ in range(n)); b = sorted(random.randint(1, lim + 1) for _ in range(m))
        if random.random() < 0.5: a, b = b, a
    else:
        a = sorted(random.randint(-lim, lim) for _ in range(n)); b = sorted(x + random.randint(-1, 1) for x in a[:m])
        b = [min(10**6, max(-10**6, x)) for x in b]; b.sort()
        if not b: b = [0]
    t = fmt(a, b)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
