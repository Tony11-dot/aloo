import json, random
random.seed(120201)
def fmt(a, x): return f"{len(a)}\n{' '.join(map(str, a))}\n{x}"
def rr(ev, od): 
    a = []
    for i in range(len(ev)):
        a.append(ev[i]); a.append(od[i])
    return a
tests = [fmt([-5,10,0,1,100,-3], 0), fmt([-5,10,0,1,100,-3], 2), fmt([1,1,1,1], 1), fmt([1,1,1,1], 2), fmt([5,10], 5), fmt([5,10], 10), fmt([5,10], 7),
  fmt([], 3), fmt([0,1,0,1,0,1], 1), fmt([0,1,0,1,0,1], 0), fmt([-5,10,0,1,100,-3], 100), fmt([-5,10,0,1,100,-3], -3), fmt([-5,10,0,1,100,-3], 10),
  fmt([-5,10,0,1,100,-3], -5), fmt([-5,10,0,1,100,-3], 1), fmt([1,9,2,8,3,7,4,6], 6), fmt([1,9,2,8,3,7,4,6], 9), fmt([1,9,2,8,3,7,4,6], 5)]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    m = random.choice([1, 2, 3, 4, 5, 8, 16, 33, 60, 150])
    span = random.choice([2, 5, 20, 1000, 1000000])
    ev = sorted(random.randint(-span, span) for _ in range(m))
    od = sorted((random.randint(-span, span) for _ in range(m)), reverse=True)
    a = rr(ev, od)
    k = random.random()
    if k < 0.45: x = random.choice(ev)
    elif k < 0.88: x = random.choice(od)
    elif k < 0.94: x = random.randint(-span - 1, span + 1)
    else: x = random.choice([ev[0], ev[-1], od[0], od[-1]])
    t = fmt(a, x)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
