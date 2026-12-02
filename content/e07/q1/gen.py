import json, random
random.seed(7101)
N = 1_000_000
tests = ["2024", "9", "1000", "1", "2", "8", "10", "11", "19", "90", "99", "100", "109", "190", "199", "909",
         "999", "1009", "9999", "10000", "99999", "100000", "999999", "1000000", "900000", "500000", "990000",
         "999990", "899999", "109999", "123456", "654321", "1999", "2999", "18", "27", "80", "81", "990", "8999",
         "100001", "99990", "700000", "989999", "999998"]
while len(tests) < 205:
    r = random.random()
    if r < 0.30:      # small numbers
        n = random.randint(1, 1000)
    elif r < 0.55:    # any size
        n = random.randint(1, N)
    elif r < 0.75:    # digits concentrated at the front: far answers
        L = random.randint(2, 6)
        n = int(str(random.randint(1, 9)) + str(random.randint(0, 9)) + '0' * (L - 2))
    elif r < 0.90:    # trailing nines: a carry must ripple through
        L = random.randint(1, 5)
        n = int(str(random.randint(1, 9)) + '9' * L)
    else:             # powers of ten times a digit, plus a little
        n = random.randint(1, 9) * 10 ** random.randint(1, 5) + random.randint(0, 9)
    if 1 <= n <= N and str(n) not in tests:
        tests.append(str(n))
print(json.dumps(tests))
