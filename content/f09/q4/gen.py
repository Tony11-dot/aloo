import json, random
random.seed(90401)
def fmt(a, b): return f"{len(a)}\n{' '.join(map(str, a))}\n{len(b)}\n{' '.join(map(str, b))}"
def both(a, b): return sorted(a) == sorted(b)
tests = [fmt([70,20,50,100],[70,50]), fmt([10,10,10,10,30],[10,10,30,10,20,10]), fmt([70,20,50,100],[70,10]), fmt([70,20,50,100],[]),
  fmt([], [5]), fmt([5], [5, 5]), fmt([5, 5], [5]), fmt([5, 5], [5, 6]), fmt([5, 6], [5, 5]), fmt([1], [2]), fmt([1,2,3], [3,2,1,1]),
  fmt([1,2,3,4], [4,3,2]), fmt([2,2,3], [2,3,3,2]), fmt([2,2,3], [2,3,3]), fmt([7], [7, 8, 9]), fmt([7, 8, 9], [9]), fmt([100000, 1], [1, 100000, 100000])]
tests = list(dict.fromkeys(tests))
want = {0: 0, 1: 0, 2: 0}
while len(tests) < 210:
    kind = random.choice([1, 1, 2, 2, 2, 0]) if random.random() < 0.9 else random.choice([0,1,2])
    vals = random.choice([2, 3, 5, 8, 30, 1000])
    big = random.choice([0, 3, 6, 12, 25, 40])
    n = random.randint(0, big + 2)
    small = [random.randint(1, vals) for _ in range(n)]
    extra = random.randint(1, 4)
    large = small + [random.randint(1, vals) for _ in range(extra)]
    random.shuffle(small); random.shuffle(large)
    if kind == 0:
        # break containment on both sides: a value (or a count) that the other lacks
        a = small[:] + [random.randint(1, vals)]; b = large[:] + [random.randint(1, vals)]
        if random.random() < 0.5 and a:
            b = b[:]; v = random.choice(a)
            while v in b: b.remove(v)
            if not b: b = [v + 1]
        if random.random() < 0.5: a, b = b, a
    elif kind == 1: a, b = small, large
    else: a, b = large, small
    if both(a, b) or not (a or b): continue
    t = fmt(a, b)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
