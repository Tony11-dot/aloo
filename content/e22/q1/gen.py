import json, random
random.seed(2201)
D = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
tests = ["28 2 1 3", "1 3 28 2", "5 1 5 1", "1 1 31 12", "31 12 1 1", "1 1 1 1", "31 12 31 12", "30 4 1 5", "1 5 30 4", "31 8 1 9", "1 9 30 9", "30 9 1 10",
         "28 2 28 2", "1 2 1 3", "1 3 1 2", "30 6 1 7", "30 11 1 12", "31 10 1 11", "15 6 15 9", "15 9 15 6", "1 10 31 10", "1 1 1 2"]
def rd():
    m = random.randint(1, 12)
    return random.randint(1, D[m - 1]), m
while len(tests) < 205:
    d1, m1 = rd()
    if random.random() < 0.3:
        m2 = min(12, max(1, m1 + random.randint(-1, 1)))
        d2 = random.randint(1, D[m2 - 1])
    else:
        d2, m2 = rd()
    t = f"{d1} {m1} {d2} {m2}"
    if t not in tests: tests.append(t)
print(json.dumps(tests))
