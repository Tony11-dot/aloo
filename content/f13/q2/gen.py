import json, random
random.seed(130201)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([-1,0,1,5]), fmt([0,1,2,-2,1,8]), fmt([-6,-1,-2,0,1] if False else [-7,-1,-2,1]), fmt([0,1]), fmt([-1,1]), fmt([0,0,1]), fmt([0,-5,3]), fmt([-5,-4,-3,-2,-1,7]),
  fmt([-1,5,5,5,5,5]), fmt([-1,5,-1,5,-1,5]), fmt([0,0,0,0,0,9]), fmt([0,9,9,9,9,9]), fmt([-1000000,1000000]), fmt([0,1,0,1,0,1,0,1]), fmt([-3,4,-3,4,-3,4,-3,4,-3,4,1])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 12, 20, 50, 100, 300])
    span = random.choice([1, 2, 5, 100, 1000000])
    mode = random.random()
    a = [random.randint(-span, span) for _ in range(n)]
    if mode < 0.3: a = sorted(a)
    elif mode < 0.4: a = [min(0, v) for v in a]
    elif mode < 0.5: a = [-abs(v) if i < n // 2 else abs(v) for i, v in enumerate(a)]
    a[0] = -abs(a[0]); a[-1] = abs(a[-1]) or 1
    if a[-1] <= 0: continue
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
