import json, random
random.seed(90301)
def fmt(iv): return f"{len(iv)}\n" + "\n".join(f"{a} {b}" for a, b in iv)
tests = [fmt([(-4,-2),(3,8),(2,4)]), fmt([(5,5)]), fmt([(1,3)]), fmt([(1,3),(1,3)]), fmt([(1,10),(2,3)]), fmt([(2,3),(1,10)]),
  fmt([(1,3),(4,6)]), fmt([(4,6),(1,3)]), fmt([(1,3),(3,5)]), fmt([(3,5),(1,3)]), fmt([(0,0),(0,0),(0,0)]), fmt([(-5,-5),(5,5)]),
  fmt([(1,5),(3,8),(6,10)]), fmt([(6,10),(3,8),(1,5)]), fmt([(1,2),(10,12),(5,6),(-3,-1)]), fmt([(1,4),(2,3),(3,5),(0,1)]),
  fmt([(-100,-98),(-99,-97),(-98,-96)]), fmt([(7,7),(7,7),(6,8)]), fmt([(1,1),(2,2),(3,3),(4,4)]), fmt([(4,4),(3,3),(2,2),(1,1)]),
  fmt([(0,20),(5,10),(8,25),(30,31),(-3,2)])]
tests = list(dict.fromkeys(tests))
while len(tests) < 210:
    n = random.choice([1, 2, 3, 4, 5, 6, 8, 10, 15, 30, 60])
    span = random.choice([5, 12, 40, 200, 1000])
    mx = random.choice([1, 2, 4, 8, 20])
    iv = []
    for _ in range(n):
        a = random.randint(-span, span)
        b = a + random.randint(0, mx)
        iv.append((a, b))
    if random.random() < 0.3: iv.sort()
    elif random.random() < 0.15: iv.sort(reverse=True)
    t = fmt(iv)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
