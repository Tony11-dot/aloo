import json, random
random.seed(2401)
tests = ["12", "30", "1", "64", "97", "2", "3", "4", "6", "9", "210", "2310", "30030", "510510", "1000000", "999999", "999983", "999979", "524288", "720720", "362880", "49", "121", "10", "100", "1001", "46189"]
tests = [t for t in tests if 1 <= int(t) <= 10**6]
while len(tests) < 205:
    k = random.random()
    if k < 0.4: v = random.randint(1, 200)
    elif k < 0.7: v = random.randint(1, 10**6)
    else:
        v = 1
        for p in random.sample([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 97, 997], random.randint(1, 5)):
            e = random.randint(1, 3)
            if v * p ** e <= 10**6: v *= p ** e
    t = str(v)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
