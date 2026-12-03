import json, random
random.seed(2301)
tests = ["39", "999", "7", "0", "9", "10", "11", "25", "77", "679", "1000000000", "999999999", "99", "88", "68", "6788", "27", "14", "4", "20", "100", "111111111", "277777788888899", "26", "36", "49", "99999", "5", "1"]
tests = [t for t in tests if int(t) <= 10**9]
while len(tests) < 205:
    k = random.random()
    if k < 0.3: v = random.randint(0, 100)
    elif k < 0.6: v = random.randint(0, 100000)
    elif k < 0.8: v = int(''.join(random.choice('23456789') for _ in range(random.randint(2, 9))))
    else: v = random.randint(0, 10**9)
    t = str(v)
    if t not in tests: tests.append(t)
print(json.dumps(tests))
