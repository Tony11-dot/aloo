import json, random
random.seed(110201)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([0,1,-1,1,0,1]), fmt([-3,-3,-3,-3]), fmt([5,10]), fmt([10,5]), fmt([]), fmt([3,0,3,0]), fmt([0,1,0,1,0,-1]), fmt([1,0]), fmt([2,2]),
  fmt([1,2,3,4]), fmt([4,3,2,1]), fmt([1,2,3,4,5,6,7,8]), fmt([8,7,6,5,4,3,2,1]), fmt([1,1,1,1,1,1]), fmt([1,0,2,0,3,0]),
  fmt([-1000000, 1000000, -1000000, 1000000]), fmt([1000000, -1000000, 1000000, -1000000]), fmt([5,1,5,1,5,1,5,1,5,1])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 4, 4, 6, 6, 8, 10, 12, 20, 50, 100, 300])
    span = random.choice([1, 2, 3, 10, 100, 1000000])
    mode = random.random()
    if mode < 0.6: a = [random.randint(-span, span) for _ in range(n)]
    elif mode < 0.8: a = sorted(random.randint(-span, span) for _ in range(n))
    elif mode < 0.9: a = sorted((random.randint(-span, span) for _ in range(n)), reverse=True)
    else: a = [random.choice([-span, span]) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
