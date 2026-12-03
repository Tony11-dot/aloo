import json, random
random.seed(2502)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([2, 5, 3]), fmt([4, 9, 6, 4]), fmt([7]), fmt([0, 100]), fmt([0]), fmt([100]), fmt([5, 5, 5]), fmt([3, 4]), fmt([3, 5]), fmt([5, 3]), fmt([0, 1, 2, 3]),
         fmt([1, 100]), fmt([0, 99]), fmt([50, 52, 51]), fmt([0, 2, 100]), fmt(list(range(101))), fmt(list(range(0, 101, 2))), fmt([100, 0, 100, 0]), fmt([10, 20, 30, 20, 10])]
while len(tests) < 205:
    n = random.choice([random.randint(2, 6), random.randint(2, 12), random.randint(3, 15), random.randint(10, 40), random.randint(20, 60)])
    lo = random.randint(0, 100); hi = random.randint(lo, min(100, lo + random.choice([20, 40, 100, 100])))
    if random.random() < 0.08: hi = lo
    a = [random.randint(lo, hi) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
