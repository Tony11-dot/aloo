import json, random
random.seed(1701)
LIM = 10**17
tests = ["0", "7", "10", "100", "101", "110", "2026", "1020", "123", "321", "5005", "1111", "90", "9",
         "9876543210", "1234567890", "1000000001", "2147483647", "2147483648", "4294967296",
         "100000000000000000", "99999999999999999", "10000000000000000", "12345678901234567",
         "98765432109876543", "11111111111111111", "50000000000000005", "90909090909090909",
         "10203040506070809", "70000000000000000", "1000000000", "1999999999", "3000000000"]
while len(tests) < 200:
    r = random.random()
    if r < 0.35:
        L = random.randint(1, 17)
        s = str(random.randint(1, 9)) + ''.join(random.choice('0123456789') for _ in range(L - 1))
    elif r < 0.55:  # many zeros: they must end up at the end
        L = random.randint(2, 17)
        s = str(random.randint(1, 9)) + ''.join(random.choice('0000000123456789') for _ in range(L - 1))
    elif r < 0.72:  # only a few distinct digits
        L = random.randint(2, 17)
        ds = random.sample('0123456789', random.randint(1, 3))
        s = str(random.randint(1, 9)) + ''.join(random.choice(ds) for _ in range(L - 1))
    elif r < 0.85:  # small numbers
        s = str(random.randint(0, 99999))
    else:
        s = str(random.randint(0, LIM))
    if int(s) <= LIM and s not in tests:
        tests.append(s)
print(json.dumps(tests))
