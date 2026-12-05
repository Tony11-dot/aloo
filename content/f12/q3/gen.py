import json, random
random.seed(120301)
def fmt(a): return f"{len(a)}\n{' '.join(map(str, a))}"
tests = [fmt([100,50,150,100,80,70,0]), fmt([17,17]), fmt([10,20,30]), fmt([0,0]), fmt([200,200]), fmt([0,200]), fmt([0,1]), fmt([200,199]), fmt([100,100,100]),
  fmt([100,100,100,100]), fmt([5,5,5,5,5,5]), fmt([0,200,0,200,0,200]), fmt([1,2,3,4,5,6,7,8,9,10]), fmt([100,0,200]), fmt([50,150,100,100]), fmt([0]*30 + [200]*30),
  fmt([1,199,2,198,3,197]), fmt(list(range(0,201,2))), fmt(list(range(201)))]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([2, 3, 4, 5, 6, 8, 12, 20, 50, 100, 300])
    r = random.random()
    if r < 0.4: lo, hi = 0, 200
    elif r < 0.7:
        c = random.randint(0, 190); lo, hi = c, min(200, c + random.choice([1, 3, 10]))
    else:
        vals = random.sample(range(201), random.choice([2, 3, 5]))
        a = [random.choice(vals) for _ in range(n)]
        t = fmt(a)
        if t not in tests: tests.append(t)
        continue
    a = [random.randint(lo, hi) for _ in range(n)]
    t = fmt(a)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
