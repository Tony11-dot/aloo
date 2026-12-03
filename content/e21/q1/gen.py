import json, random
random.seed(2101)
tests = ["1 1", "1 20", "13 17", "27 27", "100 100", "1 100000", "99999 100000", "100000 100000", "11 11", "10 10", "1 9", "18 21", "99 99", "11 19", "12 12", "1000 1100"]
while len(tests) < 205:
    k = random.random()
    if k < 0.4:
        a = random.randint(1, 200); b = a + random.randint(0, 150)
    elif k < 0.8:
        a = random.randint(1, 100000); b = min(100000, a + random.randint(0, 300))
    else:
        a = random.randint(1, 100000); b = random.randint(a, 100000)
    t = f"{a} {b}"
    if t not in tests: tests.append(t)
print(json.dumps(tests))
