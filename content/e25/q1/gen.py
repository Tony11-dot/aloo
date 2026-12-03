import json, random
random.seed(2501)
tests = ["1234 1244", "5 105", "0 0", "7 7", "0 5", "5 0", "10 1", "1 10", "123 321", "100 1", "1000000000 0", "1000000000 999999999", "999999999 999999999", "12345 12345",
         "1000 1", "7 700", "70 7", "121 12", "12 121", "909 90", "2000000000 1999999999", "1234567890 1234567890"]
tests = [t for t in tests if all(int(x) <= 10**9 for x in t.split())]
while len(tests) < 205:
    k = random.random()
    if k < 0.3:
        a = random.randint(0, 10**random.randint(1, 9)); b = random.randint(0, 10**random.randint(1, 9))
    elif k < 0.7:
        a = random.randint(0, 10**9); s = list(str(a))
        for _ in range(random.randint(0, 3)):
            s[random.randrange(len(s))] = random.choice('0123456789')
        b = int(''.join(s))
    else:
        a = random.randint(0, 10**6); b = a * 10 ** random.randint(0, 2) + random.choice([0, 0, 1, 5])
        if random.random() < 0.5: a, b = b, a
    t = f"{a} {b}"
    if t not in tests: tests.append(t)
print(json.dumps(tests))
