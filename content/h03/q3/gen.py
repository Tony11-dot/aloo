import json, random
random.seed(203103)
tests = []
seen = set()
def add(t):
    if t not in seen:
        seen.add(t)
        tests.append(t)

def case(n, top):
    hs = sorted(random.sample(range(0, top + 1), n))
    b1 = random.randint(1, max(1, top // 2))
    b2 = random.randint(0, max(0, top // 2))
    while hs[0] > b1 + 2 * b2:
        b2 += max(1, top // 10)
    return f"{n}\n{' '.join(map(str, hs))}\n{b1} {b2}\n"
for t in ["5\n1 7 9 18 23\n5 3\n", "3\n1 2 3\n1 1\n", "1\n0\n1 0\n", "1\n5\n5 0\n", "1\n5\n1 2\n", "2\n0 100\n1 0\n",
          "4\n2 4 6 8\n1 3\n", "4\n2 4 6 8\n1 4\n", "3\n10 20 30\n30 0\n", "3\n10 20 30\n2 14\n"]:
    add(t)
while len(tests) < 200:
    r = random.random()
    if r < 0.5: add(case(random.randint(1, 10), random.choice([20, 50, 100])))
    elif r < 0.8: add(case(random.randint(10, 200), random.choice([1000, 10000])))
    elif r < 0.97: add(case(random.randint(200, 800), 100000))
    else: add(case(2000, 1000000))

print(json.dumps(tests))
